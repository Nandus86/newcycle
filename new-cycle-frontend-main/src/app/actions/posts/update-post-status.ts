"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, patch } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { Post } from "@/types/post";
import type { APIResponse } from "@/types/common";

const updatePostStatusSchema = z.object({
  id: z.uuid("ID do post inválido"),
  status: z.enum(["DRAFT", "PUBLISHED"]),
});

export type UpdatePostStatusInput = z.infer<typeof updatePostStatusSchema>;

export async function updatePostStatusAction(
  data: UpdatePostStatusInput,
): Promise<APIResponse<Post>> {
  try {
    const { id, status } = updatePostStatusSchema.parse(data);

    const client = await createAuthenticatedClient();

    const post = await patch<Post>(client, `/posts/${id}/status`, {
      status,
    });

    revalidateTag(TAGS.posts);

    const pathsToRevalidate = ["/admin", "/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: post,
      message: `Post ${status === "PUBLISHED" ? "publicado" : "marcado como rascunho"} com sucesso`,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
