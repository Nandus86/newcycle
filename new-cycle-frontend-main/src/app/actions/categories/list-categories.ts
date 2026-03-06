"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { ProductCategoriesListResponse } from "@/types/category";
import type { APIResponse } from "@/types/common";
import { TAGS } from "@/lib/api/cache-tags";

const listCategoriesSchema = z.object({
  name: z.string().optional(),
  orderByName: z.enum(["asc", "desc"]).optional(),
  orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
  take: z.coerce.number().int().positive().optional(),
  skip: z.coerce.number().int().min(0).optional(),
});

export type ListCategoriesInput = z.infer<typeof listCategoriesSchema>;

export async function listCategoriesAction(
  params: ListCategoriesInput = {},
): Promise<APIResponse<ProductCategoriesListResponse>> {
  try {
    const validParams = listCategoriesSchema.parse(params);

    const client = createServerClient();

    const response = await get<ProductCategoriesListResponse>(
      client,
      "/product-categories",
      {
        params: validParams,
        tags: [TAGS.categories],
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
