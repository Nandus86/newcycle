"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { GalleryDetailResponse, GalleryItem } from "@/types/gallery";
import type { APIResponse } from "@/types/common";

const getGalleryItemSchema = z.object({
  id: z.string().uuid("ID da imagem inválido"),
});

export type GetGalleryItemInput = z.infer<typeof getGalleryItemSchema>;

export async function getGalleryItemAction(
  data: GetGalleryItemInput,
): Promise<APIResponse<GalleryItem>> {
  try {
    const { id } = getGalleryItemSchema.parse(data);

    const client = await createServerClient();

    const response = await get<GalleryDetailResponse>(client, `/gallery/${id}`);

    return {
      success: true,
      data: response.galleryItem,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
