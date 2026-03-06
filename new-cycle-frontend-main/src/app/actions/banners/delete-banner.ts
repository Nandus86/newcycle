"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { createAuthenticatedClient, del } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { TAGS } from "@/lib/api/cache-tags";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { APIResponse } from "@/types/common";

const deleteBannerSchema = z.object({
  id: z.string().uuid(),
});

export type DeleteBannerInput = z.infer<typeof deleteBannerSchema>;

export async function deleteBannerAction(
  data: DeleteBannerInput,
): Promise<APIResponse<void>> {
  try {
    const body = deleteBannerSchema.parse(data);

    const client = await createAuthenticatedClient();

    await del(client, `/banners/${body.id}`);

    revalidateTag(TAGS.banners);
    const pathsToRevalidate = ["/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({
      paths: pathsToRevalidate,
      purgeEverything: true,
    });

    return {
      success: true,
      message: "Banner deletado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
