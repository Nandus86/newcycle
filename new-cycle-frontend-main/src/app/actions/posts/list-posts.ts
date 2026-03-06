"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { PostsListResponse } from "@/types/post";
import type { APIResponse } from "@/types/common";

const listPostsSchema = z.object({
  title: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional(),
  orderByTitle: z.enum(["asc", "desc"]).optional(),
  orderByPublishedAt: z.enum(["asc", "desc"]).optional(),
  orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
  take: z.coerce.number().int().positive().optional(),
  skip: z.coerce.number().int().min(0).optional(),
});

export type ListPostsInput = z.infer<typeof listPostsSchema>;

export async function listPostsAction(
  params: ListPostsInput = {},
): Promise<APIResponse<PostsListResponse>> {
  try {
    const validParams = listPostsSchema.parse(params);

    const client = createServerClient();

    const response = await get<PostsListResponse>(client, "/posts", {
      params: validParams,
    });

    return {
      success: true,
      data: response,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
