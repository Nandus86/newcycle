"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, put } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { Post, PostDetailResponse } from "@/types/post";
import type { APIResponse } from "@/types/common";

const updatePostSchema = z.object({
  id: z.uuid("ID do post inválido"),
  title: z.string().min(1, "Título é obrigatório").max(255).trim(),
  content: z.string().min(1, "Conteúdo é obrigatório").trim(),
  slug: z.string().min(1).max(255).trim().toLowerCase(),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  mediaId: z.uuid("ID de midia inválido").nullable().optional(),
  metaTitle: z.string().max(60).trim().optional(),
  metaDescription: z.string().max(160).trim().optional(),
  publishedAt: z.iso.datetime("Data inválida").optional(),
});

export type UpdatePostInput = z.infer<typeof updatePostSchema>;

export async function updatePostAction(
  data: UpdatePostInput,
): Promise<APIResponse<Post>> {
  try {
    const { id, ...body } = updatePostSchema.parse(data);

    const client = await createAuthenticatedClient();

    const response = await put<PostDetailResponse>(
      client,
      `/posts/${id}`,
      body,
    );

    revalidateTag(TAGS.posts);

    const pathsToRevalidate = ["/admin/posts", "/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: response.post,
      message: "Post atualizado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
