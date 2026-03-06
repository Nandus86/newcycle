"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { GalleryListResponse } from "@/types/gallery";
import type { APIResponse } from "@/types/common";

const listGalleryItemsSchema = z.object({
  orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
  take: z.coerce.number().int().positive().optional(),
  skip: z.coerce.number().int().min(0).optional(),
});

export type ListGalleryItemsInput = z.infer<typeof listGalleryItemsSchema>;

export async function listGalleryItemsAction(
  params: ListGalleryItemsInput = {},
): Promise<APIResponse<GalleryListResponse>> {
  try {
    const validParams = listGalleryItemsSchema.parse(params);

    const client = await createServerClient();

    const response = await get<GalleryListResponse>(client, "/gallery", {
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
