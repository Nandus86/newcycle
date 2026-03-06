"use server";

import { z } from "zod";
import { createAuthenticatedClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { Media, MediaDetailResponse } from "@/types/media";
import type { APIResponse } from "@/types/common";

const getMediaUploadSchema = z.object({
  id: z.uuid("ID da mídia inválido"),
});

export type GetMediaUploadInput = z.infer<typeof getMediaUploadSchema>;

export async function getMediaUploadAction(
  data: GetMediaUploadInput,
): Promise<APIResponse<Media>> {
  try {
    const { id } = getMediaUploadSchema.parse(data);

    const client = await createAuthenticatedClient();

    const response = await get<MediaDetailResponse>(
      client,
      `/medias/${id}/upload`,
    );

    return {
      success: true,
      data: response.media,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
