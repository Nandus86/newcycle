"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, post } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type {
  ProductCategory,
  ProductCategoryDetailResponse,
} from "@/types/category";
import type { APIResponse } from "@/types/common";

const createCategorySchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").max(255),
  slug: z.string().min(1, "Slug é obrigatório").max(255),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

export async function createCategoryAction(
  data: CreateCategoryInput,
): Promise<APIResponse<ProductCategory>> {
  try {
    const body = createCategorySchema.parse(data);

    const client = await createAuthenticatedClient();

    const response = await post<ProductCategoryDetailResponse>(
      client,
      "/product-categories",
      body,
    );

    revalidateTag(TAGS.categories);

    const pathsToRevalidate = ["/admin/products", "/admin/categories", "/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: response.productCategory,
      message: "Categoria criada com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
