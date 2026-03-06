"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createServerClient, post } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { sendSystemEmail } from "@/lib/api/gmail";
import { envServer } from "@/lib/env.server";
import { verifyRecaptchaToken } from "@/lib/recaptcha";
import { RECAPTCHA_ACTIONS } from "@/lib/recaptcha-actions";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { Quote, QuoteDetailResponse } from "@/types/quote";
import type { Contact, ContactDetailResponse } from "@/types/contact";
import type { APIResponse } from "@/types/common";

const createPublicQuoteSchema = z.object({
  contact: z.object({
    name: z.string().min(1, "Nome é obrigatório").max(255),
    phone: z.string().min(1, "Telefone é obrigatório").max(50),
    email: z.string().email("Email inválido").optional().or(z.literal("")),
    address: z.string().optional().or(z.literal("")),
    honeypot: z.string().optional(),
  }),
  items: z
    .array(
      z.object({
        productId: z.uuid(),
        quantity: z.number().int().positive(),
        productName: z.string().optional(),
      }),
    )
    .min(1, "Adicione pelo menos um produto"),
  notes: z.string().optional(),
  recaptchaToken: z.string(),
});

export type CreatePublicQuoteInput = z.infer<typeof createPublicQuoteSchema>;

const PUBLIC_QUOTE_SUCCESS_MESSAGE =
  "Cotação enviada com sucesso! Entraremos em contato em breve.";

export async function createPublicQuoteAction(
  data: CreatePublicQuoteInput,
): Promise<APIResponse<Quote>> {
  try {
    const validated = createPublicQuoteSchema.parse(data);

    if (validated.contact.honeypot?.trim()) {
      return {
        success: true,
        data: undefined,
        message: PUBLIC_QUOTE_SUCCESS_MESSAGE,
      };
    }

    await verifyRecaptchaToken(
      validated.recaptchaToken,
      RECAPTCHA_ACTIONS.quoteRequest,
    );

    const client = createServerClient();

    const contactBody = {
      name: validated.contact.name,
      phone: validated.contact.phone,
      email: validated.contact.email || undefined,
      address: validated.contact.address || undefined,
    };

    const contactResponse = await post<ContactDetailResponse>(
      client,
      "/contacts",
      contactBody,
    );

    const contact: Contact = contactResponse.contact;

    const quoteBody = {
      contactId: contact.id,
      status: "PENDING" as const,
      items: validated.items.map(({ productId, quantity }) => ({
        productId,
        quantity,
      })),
      notes: validated.notes,
    };

    const quoteResponse = await post<QuoteDetailResponse>(
      client,
      "/quotes",
      quoteBody,
    );

    revalidateTag(TAGS.quotes);
    revalidateTag(TAGS.contacts);

    const pathsToRevalidate = ["/admin/quotes", "/admin/contacts"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    const quote = quoteResponse.quote;
    const firstName = contact.name.split(" ")[0] || contact.name;
    const formattedItems = validated.items
      .map((item, index) => {
        const label = item.productName?.trim() || `Produto ${index + 1}`;
        return `${index + 1}. ${label} — ${item.quantity} unidade(s)`;
      })
      .join("\n");

    const adminEmailText = [
      "Olá time comercial,",
      "Uma nova solicitação de cotação foi enviada pelo site.",
      "Dados do contato:",
      `• Nome: ${contact.name}`,
      `• Telefone: ${contact.phone}`,
      contact.email ? `• Email: ${contact.email}` : null,
      contact.address ? `• Endereço: ${contact.address}` : null,
      "Itens desejados:",
      formattedItems,
      validated.notes
        ? `\nObservações enviadas pelo cliente: ${validated.notes}`
        : null,
      `ID interno da cotação: ${quote.id}`,
      "Respondam o cliente diretamente para seguir com o atendimento.",
    ]
      .filter(Boolean)
      .join("\n\n");

    const userEmailText = [
      `Olá ${firstName}!`,
      "Recebemos o seu pedido de cotação e o nosso time comercial já está analisando o carrinho. Em breve entraremos em contato para continuar o atendimento.",
      "Resumo do que você enviou:",
      formattedItems,
      "Se precisar complementar alguma informação é só responder este e-mail.",
      "Abraços,",
      "Time New Cycle Reabilitação",
    ].join("\n\n");

    const notificationPromises: Promise<void>[] = [
      sendSystemEmail({
        to: envServer.ADMIN_EMAIL,
        subject: `Novo orçamento pelo site - ${contact.name}`,
        text: adminEmailText,
        replyTo: contact.email || undefined,
      }),
    ];

    if (contact.email) {
      notificationPromises.push(
        sendSystemEmail({
          to: contact.email,
          subject: "Recebemos seu pedido de orçamento",
          text: userEmailText,
        }),
      );
    }

    const emailResults = await Promise.allSettled(notificationPromises);

    emailResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error("Erro ao enviar e-mail de cotação:", result.reason);
      }
    });

    return {
      success: true,
      data: quoteResponse.quote,
      message: PUBLIC_QUOTE_SUCCESS_MESSAGE,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
