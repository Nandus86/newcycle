"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type {
  ProductSpecification,
  ProductSpecificationDetailResponse,
} from "@/types/specification";
import type { APIResponse } from "@/types/common";

const getSpecificationSchema = z.object({
  id: z.uuid("ID da especificação inválido"),
});

export type GetSpecificationInput = z.infer<typeof getSpecificationSchema>;

export async function getSpecificationAction(
  data: GetSpecificationInput,
): Promise<APIResponse<ProductSpecification>> {
  try {
    const { id } = getSpecificationSchema.parse(data);

    const client = createServerClient();

    const response = await get<ProductSpecificationDetailResponse>(
      client,
      `/product-specifications/${id}`,
    );

    return {
      success: true,
      data: response.specification,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
