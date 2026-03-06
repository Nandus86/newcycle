"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { Media, MediaDetailResponse } from "@/types/media";
import type { APIResponse } from "@/types/common";

const getMediaSchema = z.object({
  id: z.uuid("ID da mídia inválido"),
});

export type GetMediaInput = z.infer<typeof getMediaSchema>;

export async function getMediaAction(
  data: GetMediaInput,
): Promise<APIResponse<Media>> {
  try {
    const { id } = getMediaSchema.parse(data);

    const client = createServerClient();

    const response = await get<MediaDetailResponse>(client, `/medias/${id}`);

    return {
      success: true,
      data: response.media,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
