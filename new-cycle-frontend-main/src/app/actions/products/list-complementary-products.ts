"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { ProductsListResponse } from "@/types/product";
import type { APIResponse } from "@/types/common";

const listComplementaryProductsSchema = z.object({
  productId: z.uuid("ID do produto inválido"),
  isFeatured: z.boolean().optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
  orderByName: z.enum(["asc", "desc"]).optional(),
  orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
  take: z.coerce.number().int().positive().max(100).optional(),
  skip: z.coerce.number().int().min(0).optional(),
});

export type ListComplementaryProductsInput = z.infer<
  typeof listComplementaryProductsSchema
>;

export async function listComplementaryProductsAction(
  params: ListComplementaryProductsInput,
): Promise<APIResponse<ProductsListResponse>> {
  try {
    const { productId, ...query } =
      listComplementaryProductsSchema.parse(params);

    const client = await createServerClient();

    const response = await get<ProductsListResponse>(
      client,
      `/products/${productId}/complementary`,
      {
        params: query,
      },
    );

    return {
      success: true,
      data: response,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
