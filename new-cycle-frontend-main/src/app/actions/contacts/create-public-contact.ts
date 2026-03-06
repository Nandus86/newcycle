"use server";

import { z } from "zod";
import type { APIResponse } from "@/types/common";
import type { Contact } from "@/types/contact";
import { verifyRecaptchaToken } from "@/lib/recaptcha";
import { RECAPTCHA_ACTIONS } from "@/lib/recaptcha-actions";
import { sendSystemEmail } from "@/lib/api/gmail";
import { envServer } from "@/lib/env.server";
import { createContactAction } from "./create-contact";

const CONTACT_SUCCESS_MESSAGE =
  "Contato enviado com sucesso! Entraremos em contato em breve.";

const createPublicContactSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").max(255),
  phone: z.string().min(1, "Telefone é obrigatório").max(50),
  email: z.email("Email inválido").optional(),
  address: z.string().optional(),
  message: z.string().max(1000).optional(),
  honeypot: z.string().optional(),
  recaptchaToken: z.string(),
});

type CreatePublicContactInput = z.infer<typeof createPublicContactSchema>;

export async function createPublicContactAction(
  data: CreatePublicContactInput,
): Promise<APIResponse<Contact>> {
  const { honeypot, recaptchaToken, ...payload } =
    createPublicContactSchema.parse(data);

  if (honeypot?.trim()) {
    return {
      success: true,
      data: undefined,
      message: CONTACT_SUCCESS_MESSAGE,
    };
  }

  await verifyRecaptchaToken(recaptchaToken, RECAPTCHA_ACTIONS.contactForm);

  const result = await createContactAction(payload);

  if (result.success && result.data) {
    const contact = result.data;
    const firstName = contact.name.split(" ")[0] || contact.name;
    const safeMessage = payload.message?.trim();

    const adminEmailText = [
      "Olá time comercial,",
      "Um novo formulário de contato foi enviado pelo site.",
      "Dados do contato:",
      `• Nome: ${contact.name}`,
      `• Telefone: ${contact.phone}`,
      contact.email ? `• Email: ${contact.email}` : null,
      contact.address ? `• Endereço: ${contact.address}` : null,
      safeMessage
        ? `Mensagem enviada:\n${safeMessage}`
        : "O usuário não adicionou nenhuma mensagem.",
    ]
      .filter(Boolean)
      .join("\n\n");

    const userEmailText = [
      `Olá ${firstName}!`,
      "Recebemos o seu contato e vamos responder o quanto antes.",
      "Enquanto isso, se quiser complementar alguma informação é só responder este e-mail.",
      "Abraços,",
      "Time New Cycle Reabilitação",
    ].join("\n\n");

    const notifications: Promise<void>[] = [
      sendSystemEmail({
        to: envServer.ADMIN_EMAIL,
        subject: `Novo contato pelo site - ${contact.name}`,
        text: adminEmailText,
        replyTo: contact.email || undefined,
      }),
    ];

    if (contact.email) {
      notifications.push(
        sendSystemEmail({
          to: contact.email,
          subject: "Recebemos sua mensagem",
          text: userEmailText,
        }),
      );
    }

    const results = await Promise.allSettled(notifications);
    results.forEach((notification) => {
      if (notification.status === "rejected") {
        console.error(
          "Erro ao enviar e-mail de contato público:",
          notification.reason,
        );
      }
    });
  }

  return result;
}
