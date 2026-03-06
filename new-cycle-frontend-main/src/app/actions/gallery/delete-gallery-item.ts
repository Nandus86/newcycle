"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { createAuthenticatedClient, del } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { TAGS } from "@/lib/api/cache-tags";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { APIResponse } from "@/types/common";

const deleteGalleryItemSchema = z.object({
  id: z.string().uuid(),
});

export type DeleteGalleryItemInput = z.infer<typeof deleteGalleryItemSchema>;

export async function deleteGalleryItemAction(
  data: DeleteGalleryItemInput,
): Promise<APIResponse<void>> {
  try {
    const body = deleteGalleryItemSchema.parse(data);

    const client = await createAuthenticatedClient();

    await del(client, `/gallery/${body.id}`);

    revalidateTag(TAGS.gallery);
    const pathsToRevalidate = ["/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({
      paths: pathsToRevalidate,
      purgeEverything: true,
    });

    return {
      success: true,
      message: "Imagem removida com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
