"use server";

import { z } from "zod";
import { createAuthenticatedClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { MediasListResponse } from "@/types/media";
import type { APIResponse } from "@/types/common";

const listMediaSchema = z.object({
  title: z.string().optional(),
  type: z.enum(["IMAGE", "VIDEO", "AUDIO", "DOCUMENT", "OTHER"]).optional(),
  orderByTitle: z.enum(["asc", "desc"]).optional(),
  orderByFilename: z.enum(["asc", "desc"]).optional(),
  orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
  take: z.coerce.number().int().positive().optional(),
  skip: z.coerce.number().int().min(0).optional(),
});

export type ListMediaInput = z.infer<typeof listMediaSchema>;

export async function listMediaAction(
  params: ListMediaInput = {},
): Promise<APIResponse<MediasListResponse>> {
  try {
    const validParams = listMediaSchema.parse(params);

    const client = await createAuthenticatedClient();

    const response = await get<MediasListResponse>(client, "/medias", {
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
