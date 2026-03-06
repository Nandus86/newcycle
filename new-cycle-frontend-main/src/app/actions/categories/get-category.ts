"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type {
  ProductCategory,
  ProductCategoryDetailResponse,
} from "@/types/category";
import type { APIResponse } from "@/types/common";

const getCategorySchema = z.object({
  id: z.uuid("ID da categoria inválido"),
});

export type GetCategoryInput = z.infer<typeof getCategorySchema>;

export async function getCategoryAction(
  data: GetCategoryInput,
): Promise<APIResponse<ProductCategory>> {
  try {
    const { id } = getCategorySchema.parse(data);

    const client = createServerClient();

    const response = await get<ProductCategoryDetailResponse>(
      client,
      `/product-categories/${id}`,
    );

    return {
      success: true,
      data: response.productCategory,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
