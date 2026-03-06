"use server";

import { z } from "zod";
import { createAuthenticatedClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { QuotesListResponse } from "@/types/quote";
import type { APIResponse } from "@/types/common";

const listQuotesSchema = z.object({
  contactId: z.uuid().optional(),
  status: z
    .enum(["PENDING", "SENT", "RESPONDED", "WON", "LOST", "SPAM"])
    .optional(),
  orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
  take: z.coerce.number().int().positive().optional(),
  skip: z.coerce.number().int().min(0).optional(),
});

export type ListQuotesInput = z.infer<typeof listQuotesSchema>;

export async function listQuotesAction(
  params: ListQuotesInput = {},
): Promise<APIResponse<QuotesListResponse>> {
  try {
    const validParams = listQuotesSchema.parse(params);

    const client = await createAuthenticatedClient();

    const response = await get<QuotesListResponse>(client, "/quotes", {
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
