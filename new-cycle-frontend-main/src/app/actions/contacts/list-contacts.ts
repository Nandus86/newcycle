"use server";

import { z } from "zod";
import { createAuthenticatedClient } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { ContactsListResponse } from "@/types/contact";
import type { APIResponse } from "@/types/common";

const listContactsSchema = z.object({
  name: z.string().optional(),
  orderByName: z.enum(["asc", "desc"]).optional(),
  orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
  take: z.coerce.number().int().positive().optional(),
  skip: z.coerce.number().int().min(0).optional(),
});

export type ListContactsInput = z.infer<typeof listContactsSchema>;

export async function listContactsAction(
  params: ListContactsInput = {},
): Promise<APIResponse<ContactsListResponse>> {
  try {
    const validParams = listContactsSchema.parse(params);

    const client = await createAuthenticatedClient();

    const response = await client.get<ContactsListResponse>("/contacts", {
      params: validParams,
    });

    return {
      success: true,
      data: response,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
