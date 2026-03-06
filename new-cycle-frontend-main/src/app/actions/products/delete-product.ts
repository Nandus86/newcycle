"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { createAuthenticatedClient, del } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { TAGS } from "@/lib/api/cache-tags";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { APIResponse } from "@/types/common";

const deleteProductSchema = z.object({
  id: z.uuid("ID do produto inválido"),
});

export type DeleteProductInput = z.infer<typeof deleteProductSchema>;

export async function deleteProductAction(
  data: DeleteProductInput,
): Promise<APIResponse<null>> {
  try {
    const { id } = deleteProductSchema.parse(data);

    const client = await createAuthenticatedClient();

    await del(client, `/products/${id}`);

    revalidateTag(TAGS.products);

    const pathsToRevalidate = ["/admin", "/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: null,
      message: "Produto deletado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
