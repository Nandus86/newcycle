"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, del } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { APIResponse } from "@/types/common";

const deletePostSchema = z.object({
  id: z.uuid("ID do post inválido"),
});

export type DeletePostInput = z.infer<typeof deletePostSchema>;

export async function deletePostAction(
  data: DeletePostInput,
): Promise<APIResponse<null>> {
  try {
    const { id } = deletePostSchema.parse(data);

    const client = await createAuthenticatedClient();

    await del(client, `/posts/${id}`);

    revalidateTag(TAGS.posts);

    const pathsToRevalidate = ["/admin/posts", "/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: null,
      message: "Post deletado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
