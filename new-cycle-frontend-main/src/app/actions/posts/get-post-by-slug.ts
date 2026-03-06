"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { Post, PostDetailResponse } from "@/types/post";
import type { APIResponse } from "@/types/common";

const getPostSchema = z.object({
  slug: z.string("Slug do post inválido"),
});

export type GetPostBySlugInput = z.infer<typeof getPostSchema>;

export async function getPostBySlugAction(
  data: GetPostBySlugInput,
): Promise<APIResponse<Post>> {
  try {
    const { slug } = getPostSchema.parse(data);

    const client = createServerClient();

    const response = await get<PostDetailResponse>(
      client,
      `/posts/slug/${slug}`,
    );

    return {
      success: true,
      data: response.post,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
