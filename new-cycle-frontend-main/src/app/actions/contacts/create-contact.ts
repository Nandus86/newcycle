"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createServerClient, post } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { Contact, ContactDetailResponse } from "@/types/contact";
import type { APIResponse } from "@/types/common";

const createContactSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").max(255),
  phone: z.string().min(1, "Telefone é obrigatório").max(50),
  email: z.email("Email inválido").optional(),
  address: z.string().optional(),
  message: z.string().max(1000).optional(),
});

type CreateContactInput = z.infer<typeof createContactSchema>;

const CONTACT_SUCCESS_MESSAGE =
  "Contato enviado com sucesso! Entraremos em contato em breve.";

export async function createContactAction(
  data: CreateContactInput,
): Promise<APIResponse<Contact>> {
  try {
    const validated = createContactSchema.parse(data);

    const body = {
      name: validated.name.trim(),
      phone: validated.phone.trim(),
      email: validated.email?.trim() || undefined,
      address: validated.address?.trim() || undefined,
    };

    const client = createServerClient();

    const response = await post<ContactDetailResponse>(
      client,
      "/contacts",
      body,
    );

    revalidateTag(TAGS.contacts);

    const pathsToRevalidate = ["/admin/contacts"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: response.contact,
      message: CONTACT_SUCCESS_MESSAGE,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
