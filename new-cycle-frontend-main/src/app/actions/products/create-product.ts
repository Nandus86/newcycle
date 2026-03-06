"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { createAuthenticatedClient, post } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { TAGS } from "@/lib/api/cache-tags";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { Product } from "@/types/product";
import type { APIResponse } from "@/types/common";

const createProductSchema = z.object({
  name: z.string().min(1).trim(),
  slug: z.string().min(1).trim(),
  description: z.string().min(1).trim(),
  shortDescription: z.string().min(1).trim(),
  status: z.enum(["DRAFT", "PUBLISHED"]).default("DRAFT"),
  isFeatured: z.boolean(),
  metaTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  categoryId: z.uuid().nullable().optional(),
  featuredImageId: z.uuid().nullable().optional(),
  videoId: z.uuid().nullable().optional(),
  galleryIds: z.array(z.uuid()).default([]),
  specifications: z
    .array(
      z.object({
        key: z.string().min(1).trim(),
        value: z.string().min(1).trim(),
        order: z.number().int().optional(),
      }),
    )
    .default([]),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;

export async function createProductAction(
  data: CreateProductInput,
): Promise<APIResponse<Product>> {
  try {
    const body = createProductSchema.parse(data);

    const client = await createAuthenticatedClient();

    const product = await post<Product>(client, "/products", body);

    revalidateTag(TAGS.products);

    const pathsToRevalidate = ["/admin", "/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    if (body.categoryId) {
      revalidateTag(TAGS.categories);
    }

    return {
      success: true,
      data: product,
      message: "Produto criado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
