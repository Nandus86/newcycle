"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { createAuthenticatedClient, put } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { TAGS } from "@/lib/api/cache-tags";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { Banner } from "@/types/banner";
import type { APIResponse } from "@/types/common";

const updateBannerSchema = z.object({
  id: z.string().uuid(),
  link: z.string().url().nullable().or(z.literal("")),
});

export type UpdateBannerInput = z.infer<typeof updateBannerSchema>;

export async function updateBannerAction(
  data: UpdateBannerInput,
): Promise<APIResponse<Banner>> {
  try {
    const body = updateBannerSchema.parse(data);

    // Convert empty string to null for nullable link
    const payload = {
      link: body.link === "" ? null : body.link,
    };

    const client = await createAuthenticatedClient();

    const banner = await put<Banner>(client, `/banners/${body.id}`, payload);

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
      message: "Banner atualizado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
