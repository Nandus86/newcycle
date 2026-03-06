"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { Post, PostDetailResponse } from "@/types/post";
import type { APIResponse } from "@/types/common";

const getPostSchema = z.object({
  id: z.uuid("ID do post inválido"),
});

export type GetPostInput = z.infer<typeof getPostSchema>;

export async function getPostAction(
  data: GetPostInput,
): Promise<APIResponse<Post>> {
  try {
    const { id } = getPostSchema.parse(data);

    const client = createServerClient();

    const response = await get<PostDetailResponse>(client, `/posts/${id}`);

    return {
      success: true,
      data: response.post,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
