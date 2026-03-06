"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { BannerListResponse } from "@/types/banner";
import type { APIResponse } from "@/types/common";

const listBannersSchema = z.object({
  orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
  take: z.coerce.number().int().positive().optional(),
  skip: z.coerce.number().int().min(0).optional(),
});

export type ListBannersInput = z.infer<typeof listBannersSchema>;

export async function listBannersAction(
  params: ListBannersInput = {},
): Promise<APIResponse<BannerListResponse>> {
  try {
    const validParams = listBannersSchema.parse(params);

    const client = await createServerClient();

    const response = await get<BannerListResponse>(client, "/banners", {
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
