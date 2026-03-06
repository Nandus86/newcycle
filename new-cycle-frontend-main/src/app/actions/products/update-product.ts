"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, put } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { Product } from "@/types/product";
import type { APIResponse } from "@/types/common";

const updateProductSchema = z.object({
  id: z.uuid("ID do produto inválido"),
  name: z.string().min(1).trim().optional(),
  slug: z.string().min(1).trim().optional(),
  description: z.string().min(1).trim().optional(),
  shortDescription: z.string().min(1).trim().optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
  isFeatured: z.boolean().optional(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  categoryId: z.uuid().nullable().optional(),
  featuredImageId: z.uuid().nullable().optional(),
  videoId: z.uuid().nullable().optional(),
  galleryIds: z.array(z.uuid()).optional(),
  specifications: z
    .array(
      z.object({
        key: z.string().min(1).trim(),
        value: z.string().min(1).trim(),
        order: z.number().int().optional(),
      }),
    )
    .optional(),
});

export type UpdateProductInput = z.infer<typeof updateProductSchema>;

export async function updateProductAction(
  data: UpdateProductInput,
): Promise<APIResponse<Product>> {
  try {
    const { id, ...body } = updateProductSchema.parse(data);

    const client = await createAuthenticatedClient();

    const product = await put<Product>(client, `/products/${id}`, body);

    revalidateTag(TAGS.products);

    const pathsToRevalidate = ["/admin", "/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: product,
      message: "Produto atualizado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
