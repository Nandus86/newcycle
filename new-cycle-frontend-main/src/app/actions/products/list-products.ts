"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { ProductsListResponse } from "@/types/product";
import type { APIResponse } from "@/types/common";

const listProductsSchema = z.object({
  name: z.string().optional(),
  categoryId: z.uuid("ID de categoria inválido").optional(),
  isFeatured: z
    .preprocess((value) => {
      if (typeof value === "string") {
        if (value === "true") return true;
        if (value === "false") return false;
        if (value.trim() === "") return undefined;
      }
      return value;
    }, z.boolean())
    .optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
  orderByName: z.enum(["asc", "desc"]).optional(),
  orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
  take: z.coerce.number().int().positive().max(100).optional(),
  skip: z.coerce.number().int().min(0).optional(),
});

export type ListProductsInput = z.infer<typeof listProductsSchema>;

export async function listProductsAction(
  params: ListProductsInput = {},
): Promise<APIResponse<ProductsListResponse>> {
  try {
    const validParams = listProductsSchema.parse(params);

    const client = await createServerClient();

    const response = await get<ProductsListResponse>(client, "/products", {
      params: validParams,
    });

    return {
      success: true,
      data: response,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
