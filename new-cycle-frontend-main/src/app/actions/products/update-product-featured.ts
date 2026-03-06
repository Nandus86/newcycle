"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, patch } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { Product } from "@/types/product";
import type { APIResponse } from "@/types/common";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";

const updateProductFeaturedSchema = z.object({
  id: z.uuid("ID do produto inválido"),
  isFeatured: z.boolean(),
});

export type UpdateProductFeaturedInput = z.infer<
  typeof updateProductFeaturedSchema
>;

export async function updateProductFeaturedAction(
  data: UpdateProductFeaturedInput,
): Promise<APIResponse<Product>> {
  try {
    const { id, isFeatured } = updateProductFeaturedSchema.parse(data);

    const client = await createAuthenticatedClient();

    const product = await patch<Product>(client, `/products/${id}/featured`, {
      isFeatured,
    });

    revalidateTag(TAGS.products);

    const pathsToRevalidate = ["/admin", "/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: product,
      message: `Produto ${isFeatured ? "destacado" : "removido dos destaques"} com sucesso`,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
