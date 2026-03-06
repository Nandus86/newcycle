"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { createAuthenticatedClient, put } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { TAGS } from "@/lib/api/cache-tags";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { GalleryItem } from "@/types/gallery";
import type { APIResponse } from "@/types/common";

const updateGalleryItemSchema = z
  .object({
    id: z.string().uuid(),
    name: z.string().min(1).max(255).optional(),
    link: z
      .string()
      .url("Link deve ser uma URL válida")
      .nullable()
      .or(z.literal(""))
      .optional(),
  })
  .refine(
    (data) => data.name !== undefined || data.link !== undefined,
    "Informe nome ou link para atualizar",
  );

export type UpdateGalleryItemInput = z.infer<typeof updateGalleryItemSchema>;

export async function updateGalleryItemAction(
  data: UpdateGalleryItemInput,
): Promise<APIResponse<GalleryItem>> {
  try {
    const { id, ...payload } = updateGalleryItemSchema.parse(data);

    const body = {
      ...(payload.name !== undefined && { name: payload.name }),
      ...(payload.link !== undefined && {
        link: payload.link === "" ? null : payload.link,
      }),
    };

    const client = await createAuthenticatedClient();

    const galleryItem = await put<GalleryItem>(client, `/gallery/${id}`, body);

    revalidateTag(TAGS.gallery);
    const pathsToRevalidate = ["/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({
      paths: pathsToRevalidate,
      purgeEverything: true,
    });

    return {
      success: true,
      data: galleryItem,
      message: "Imagem atualizada com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
