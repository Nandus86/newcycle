"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, patch } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { Product } from "@/types/product";
import type { APIResponse } from "@/types/common";

const updateProductStatusSchema = z.object({
  id: z.uuid("ID do produto inválido"),
  status: z.enum(["DRAFT", "PUBLISHED"]),
});

export type UpdateProductStatusInput = z.infer<
  typeof updateProductStatusSchema
>;

export async function updateProductStatusAction(
  data: UpdateProductStatusInput,
): Promise<APIResponse<Product>> {
  try {
    const { id, status } = updateProductStatusSchema.parse(data);

    const client = await createAuthenticatedClient();

    const product = await patch<Product>(client, `/products/${id}/status`, {
      status,
    });

    revalidateTag(TAGS.products);

    const pathsToRevalidate = ["/admin", "/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: product,
      message: `Produto ${status === "PUBLISHED" ? "publicado" : "marcado como rascunho"} com sucesso`,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
