"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { createAuthenticatedClient, del } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { TAGS } from "@/lib/api/cache-tags";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { APIResponse } from "@/types/common";

const deletePartnerLogoSchema = z.object({
  id: z.string().uuid(),
});

export type DeletePartnerLogoInput = z.infer<typeof deletePartnerLogoSchema>;

export async function deletePartnerLogoAction(
  data: DeletePartnerLogoInput,
): Promise<APIResponse<void>> {
  try {
    const body = deletePartnerLogoSchema.parse(data);

    const client = await createAuthenticatedClient();

    await del(client, `/partner-logos/${body.id}`);

    revalidateTag(TAGS.partnerLogos);
    const pathsToRevalidate = ["/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({
      paths: pathsToRevalidate,
      purgeEverything: true,
    });

    return {
      success: true,
      message: "Logo deletada com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
