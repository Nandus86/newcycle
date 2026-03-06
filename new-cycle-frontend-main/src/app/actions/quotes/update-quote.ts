"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, put } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { Quote, QuoteDetailResponse } from "@/types/quote";
import type { APIResponse } from "@/types/common";

const updateQuoteSchema = z.object({
  id: z.uuid("ID da cotação inválido"),
  contactId: z.uuid().optional(),
  status: z
    .enum(["PENDING", "SENT", "RESPONDED", "WON", "LOST", "SPAM"])
    .optional(),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        productId: z.uuid(),
        quantity: z.number().int().positive(),
      }),
    )
    .optional(),
});

export type UpdateQuoteInput = z.infer<typeof updateQuoteSchema>;

export async function updateQuoteAction(
  data: UpdateQuoteInput,
): Promise<APIResponse<Quote>> {
  try {
    const { id, ...body } = updateQuoteSchema.parse(data);

    const client = await createAuthenticatedClient();

    const response = await put<QuoteDetailResponse>(
      client,
      `/quotes/${id}`,
      body,
    );

    revalidateTag(TAGS.quotes);

    const pathsToRevalidate = ["/admin/quotes"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: response.quote,
      message: "Cotação atualizado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
