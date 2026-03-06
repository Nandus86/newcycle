"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { Banner, BannerDetailResponse } from "@/types/banner";
import type { APIResponse } from "@/types/common";

const getBannerSchema = z.object({
  id: z.uuid("ID do banner inválido"),
});

export type GetBannerInput = z.infer<typeof getBannerSchema>;

export async function getBannerAction(
  data: GetBannerInput,
): Promise<APIResponse<Banner>> {
  try {
    const { id } = getBannerSchema.parse(data);

    const client = createServerClient();

    const response = await get<BannerDetailResponse>(client, `/banners/${id}`);

    return {
      success: true,
      data: response.banner,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
