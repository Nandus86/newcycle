"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { createAuthenticatedClient, post } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { TAGS } from "@/lib/api/cache-tags";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { Banner } from "@/types/banner";
import type { APIResponse } from "@/types/common";

const createBannerSchema = z.object({
  mediaId: z.string().uuid(),
  link: z.string().url().optional().or(z.literal("")),
});

export type CreateBannerInput = z.infer<typeof createBannerSchema>;

export async function createBannerAction(
  data: CreateBannerInput,
): Promise<APIResponse<Banner>> {
  try {
    const body = createBannerSchema.parse(data);

    // Convert empty string to undefined for optional link
    const payload = {
      mediaId: body.mediaId,
      ...(body.link && body.link !== "" && { link: body.link }),
    };

    const client = await createAuthenticatedClient();

    const banner = await post<Banner>(client, "/banners", payload);

    revalidateTag(TAGS.banners);
    const pathsToRevalidate = ["/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({
      paths: pathsToRevalidate,
      purgeEverything: true,
    });

    return {
      success: true,
      data: banner,
      message: "Banner criado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
