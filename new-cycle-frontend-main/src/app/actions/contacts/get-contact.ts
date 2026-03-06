"use server";

import { z } from "zod";
import { createAuthenticatedClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { Contact, ContactDetailResponse } from "@/types/contact";
import type { APIResponse } from "@/types/common";

const getContactSchema = z.object({
  id: z.uuid("ID do contato inválido"),
});

export type GetContactInput = z.infer<typeof getContactSchema>;

export async function getContactAction(
  data: GetContactInput,
): Promise<APIResponse<Contact>> {
  try {
    const { id } = getContactSchema.parse(data);

    const client = await createAuthenticatedClient();

    const response = await get<ContactDetailResponse>(
      client,
      `/contacts/${id}`,
    );

    return {
      success: true,
      data: response.contact,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
