"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createServerClient, post } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { Quote, QuoteDetailResponse } from "@/types/quote";
import type { APIResponse } from "@/types/common";

const createQuoteSchema = z.object({
  contactId: z.uuid(),
  status: z.enum(["PENDING", "SENT", "RESPONDED", "WON", "LOST", "SPAM"]),
  notes: z.string().optional(),
  items: z.array(
    z.object({
      productId: z.uuid(),
      quantity: z.number().int().positive(),
    }),
  ),
});

export type CreateQuoteInput = z.infer<typeof createQuoteSchema>;

export async function createQuoteAction(
  data: CreateQuoteInput,
): Promise<APIResponse<Quote>> {
  try {
    const body = createQuoteSchema.parse(data);

    const client = createServerClient();

    const response = await post<QuoteDetailResponse>(client, "/quotes", body);

    revalidateTag(TAGS.quotes);

    const pathsToRevalidate = ["/admin/quotes"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: response.quote,
      message: "Cotação enviada com sucesso! Entraremos em contato em breve.",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
