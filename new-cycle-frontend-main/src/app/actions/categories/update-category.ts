"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, put } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type {
  ProductCategory,
  ProductCategoryDetailResponse,
} from "@/types/category";
import type { APIResponse } from "@/types/common";

const updateCategorySchema = z.object({
  id: z.uuid("ID da categoria inválido"),
  name: z.string().min(1).max(255),
  slug: z.string().min(1).max(255),
});

export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

export async function updateCategoryAction(
  data: UpdateCategoryInput,
): Promise<APIResponse<ProductCategory>> {
  try {
    const { id, ...body } = updateCategorySchema.parse(data);

    const client = await createAuthenticatedClient();

    const response = await put<ProductCategoryDetailResponse>(
      client,
      `/product-categories/${id}`,
      body,
    );

    revalidateTag(TAGS.categories);

    const pathsToRevalidate = ["/admin/products", "/admin/categories", "/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: response.productCategory,
      message: "Categoria atualizada com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
