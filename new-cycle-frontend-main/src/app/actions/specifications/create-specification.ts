"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, post } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type {
  ProductSpecification,
  ProductSpecificationDetailResponse,
} from "@/types/specification";
import type { APIResponse } from "@/types/common";

const createSpecificationSchema = z.object({
  key: z.string().min(1).trim(),
  value: z.string().min(1).trim(),
  productId: z.uuid("ID do produto inválido").min(1).trim(),
  order: z.number().int().optional(),
});

export type CreateSpecificationInput = z.infer<
  typeof createSpecificationSchema
>;

export async function createSpecificationAction(
  data: CreateSpecificationInput,
): Promise<APIResponse<ProductSpecification>> {
  try {
    const body = createSpecificationSchema.parse(data);

    const client = await createAuthenticatedClient();

    const response = await post<ProductSpecificationDetailResponse>(
      client,
      "/product-specifications",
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
      message: "Especificação criada com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
