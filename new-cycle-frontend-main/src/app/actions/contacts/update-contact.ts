"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, put } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { Contact, ContactDetailResponse } from "@/types/contact";
import type { APIResponse } from "@/types/common";

const updateContactSchema = z.object({
  id: z.uuid("ID do contato inválido"),
  name: z.string().min(1, "Nome é obrigatório").max(255),
  phone: z.string().min(1, "Telefone é obrigatório").max(50),
  email: z.email("Email inválido").optional(),
  address: z.string().optional(),
});

export type UpdateContactInput = z.infer<typeof updateContactSchema>;

export async function updateContactAction(
  data: UpdateContactInput,
): Promise<APIResponse<Contact>> {
  try {
    const { id, ...body } = updateContactSchema.parse(data);

    const client = await createAuthenticatedClient();

    const response = await put<ContactDetailResponse>(
      client,
      `/contacts/${id}`,
      body,
    );

    revalidateTag(TAGS.contacts);

    const pathsToRevalidate = ["/admin/contacts"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: response.contact,
      message: "Contato atualizado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
