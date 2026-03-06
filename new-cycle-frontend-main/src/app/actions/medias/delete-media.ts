"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, del } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { APIResponse } from "@/types/common";

const deleteMediaSchema = z.object({
  id: z.uuid("ID da mídia inválido"),
});

export type DeleteMediaInput = z.infer<typeof deleteMediaSchema>;

export async function deleteMediaAction(
  data: DeleteMediaInput,
): Promise<APIResponse<null>> {
  try {
    const { id } = deleteMediaSchema.parse(data);

    const client = await createAuthenticatedClient();

    await del(client, `/medias/${id}`);

    revalidateTag(TAGS.medias);

    const pathsToRevalidate = ["/admin", "/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: null,
      message: "Mídia deletada com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
