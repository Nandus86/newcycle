"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type {
  ProductCategory,
  ProductCategoryDetailResponse,
} from "@/types/category";
import type { APIResponse } from "@/types/common";

const getCategoryBySlugSchema = z.object({
  slug: z.string("Slug da categoria inválido"),
});

export type GetCategoryBySlugInput = z.infer<typeof getCategoryBySlugSchema>;

export async function getCategoryBySlugAction(
  data: GetCategoryBySlugInput,
): Promise<APIResponse<ProductCategory>> {
  try {
    const { slug } = getCategoryBySlugSchema.parse(data);

    const client = createServerClient();

    const response = await get<ProductCategoryDetailResponse>(
      client,
      `/product-categories/slug/${slug}`,
    );

    return {
      success: true,
      data: response.productCategory,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
