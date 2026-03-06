"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { Quote, QuoteDetailResponse } from "@/types/quote";
import type { APIResponse } from "@/types/common";

const getQuoteSchema = z.object({
  id: z.uuid("ID da cotação inválido"),
});

export type GetQuoteInput = z.infer<typeof getQuoteSchema>;

export async function getQuoteAction(
  data: GetQuoteInput,
): Promise<APIResponse<Quote>> {
  try {
    const { id } = getQuoteSchema.parse(data);

    const client = createServerClient();

    const response = await get<QuoteDetailResponse>(client, `/quotes/${id}`);

    return {
      success: true,
      data: response.quote,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
