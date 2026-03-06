"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { createAuthenticatedClient, post } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { TAGS } from "@/lib/api/cache-tags";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { GalleryItem } from "@/types/gallery";
import type { APIResponse } from "@/types/common";

const createGalleryItemSchema = z.object({
  name: z.string().min(1, "Nome obrigatório").max(255),
  mediaId: z.string().uuid("Selecione uma imagem"),
  link: z
    .string()
    .url("Link deve ser uma URL válida")
    .optional()
    .or(z.literal("")),
});

export type CreateGalleryItemInput = z.infer<typeof createGalleryItemSchema>;

export async function createGalleryItemAction(
  data: CreateGalleryItemInput,
): Promise<APIResponse<GalleryItem>> {
  try {
    const body = createGalleryItemSchema.parse(data);

    const payload = {
      name: body.name,
      mediaId: body.mediaId,
      ...(body.link && body.link !== "" && { link: body.link }),
    };

    const client = await createAuthenticatedClient();

    const galleryItem = await post<GalleryItem>(client, "/gallery", payload);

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
      message: "Imagem adicionada à galeria com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
