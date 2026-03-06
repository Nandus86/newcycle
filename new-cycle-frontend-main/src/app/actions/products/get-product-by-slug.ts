"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { Product, ProductDetailResponse } from "@/types/product";
import type { APIResponse } from "@/types/common";

const getProductSchema = z.object({
  slug: z.string("Slug do produto inválido"),
});

export type GetProductBySlugInput = z.infer<typeof getProductSchema>;

export async function getProductBySlugAction(
  data: GetProductBySlugInput,
): Promise<APIResponse<Product>> {
  try {
    const { slug } = getProductSchema.parse(data);

    const client = createServerClient();

    const response = await get<ProductDetailResponse>(
      client,
      `/products/slug/${slug}`,
    );

    return {
      success: true,
      data: response.product,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
