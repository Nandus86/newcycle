"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, put } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { Media, MediaDetailResponse } from "@/types/media";
import type { APIResponse } from "@/types/common";

const updateMediaSchema = z.object({
  id: z.uuid("ID da mídia inválido"),
  title: z.string().min(1).max(255),
  description: z.string().min(1).optional(),
  altText: z.string().min(1).optional(),
  height: z.number().optional(),
  width: z.number().optional(),
});

export type UpdateMediaInput = z.infer<typeof updateMediaSchema>;

export async function updateMediaAction(
  data: UpdateMediaInput,
): Promise<APIResponse<Media>> {
  try {
    const { id, ...body } = updateMediaSchema.parse(data);

    const client = await createAuthenticatedClient();

    const response = await put<MediaDetailResponse>(
      client,
      `/medias/${id}`,
      body,
    );

    revalidateTag(TAGS.medias);

    const pathsToRevalidate = ["/admin", "/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: response.media,
      message: "Mídia atualizada com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
