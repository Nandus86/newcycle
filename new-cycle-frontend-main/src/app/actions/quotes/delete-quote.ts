"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, del } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { APIResponse } from "@/types/common";

const deleteQuoteSchema = z.object({
  id: z.uuid("ID da cotação inválido"),
});

export type DeleteQuoteInput = z.infer<typeof deleteQuoteSchema>;

export async function deleteQuoteAction(
  data: DeleteQuoteInput,
): Promise<APIResponse<null>> {
  try {
    const { id } = deleteQuoteSchema.parse(data);

    const client = await createAuthenticatedClient();

    await del(client, `/quotes/${id}`);

    revalidateTag(TAGS.quotes);

    const pathsToRevalidate = ["/admin/quotes"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: null,
      message: "Cotação deletada com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
