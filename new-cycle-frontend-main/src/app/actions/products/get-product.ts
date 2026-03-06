"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { Product, ProductDetailResponse } from "@/types/product";
import type { APIResponse } from "@/types/common";

const getProductSchema = z.object({
  id: z.uuid("ID do produto inválido"),
});

export type GetProductInput = z.infer<typeof getProductSchema>;

export async function getProductAction(
  data: GetProductInput,
): Promise<APIResponse<Product>> {
  try {
    const { id } = getProductSchema.parse(data);

    const client = createServerClient();

    const response = await get<ProductDetailResponse>(
      client,
      `/products/${id}`,
    );

    return {
      success: true,
      data: response.product,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
