"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { ProductSpecificationsListResponse } from "@/types/specification";
import type { APIResponse } from "@/types/common";

const listSpecificationsSchema = z.object({
  productId: z.string().optional(),
  orderByKey: z.enum(["asc", "desc"]).optional(),
  orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
  orderByOrder: z.enum(["asc", "desc"]).optional(),
  take: z.coerce.number().int().positive().optional(),
  skip: z.coerce.number().int().min(0).optional(),
});

export type ListSpecificationsInput = z.infer<typeof listSpecificationsSchema>;

export async function listSpecificationsAction(
  params: ListSpecificationsInput = {},
): Promise<APIResponse<ProductSpecificationsListResponse>> {
  try {
    const validParams = listSpecificationsSchema.parse(params);

    const client = createServerClient();

    const response = await get<ProductSpecificationsListResponse>(
      client,
      "/product-specifications",
      { params: validParams },
    );

    return {
      success: true,
      data: response,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
