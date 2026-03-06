"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, put } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type {
  ProductSpecification,
  ProductSpecificationDetailResponse,
} from "@/types/specification";
import type { APIResponse } from "@/types/common";

const updateSpecificationSchema = z.object({
  id: z.uuid("ID da especificação inválido"),
  key: z.string().min(1).trim(),
  value: z.string().min(1).trim(),
  order: z.number().int().optional(),
});

export type UpdateSpecificationInput = z.infer<
  typeof updateSpecificationSchema
>;

export async function updateSpecificationAction(
  data: UpdateSpecificationInput,
): Promise<APIResponse<ProductSpecification>> {
  try {
    const { id, ...body } = updateSpecificationSchema.parse(data);

    const client = await createAuthenticatedClient();

    const response = await put<ProductSpecificationDetailResponse>(
      client,
      `/product-specifications/${id}`,
      body,
    );

    revalidateTag(TAGS.specifications);

    const pathsToRevalidate = ["/admin/products", "/produtos"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    revalidateTag(TAGS.products);

    return {
      success: true,
      data: response.specification,
      message: "Especificação atualizada com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
