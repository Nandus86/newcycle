"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { createAuthenticatedClient, post } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { TAGS } from "@/lib/api/cache-tags";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { PartnerLogo } from "@/types/partner-logo";
import type { APIResponse } from "@/types/common";

const createPartnerLogoSchema = z.object({
  name: z.string().min(1, "Nome obrigatório").max(255),
  mediaId: z.string().uuid("Selecione uma imagem"),
  link: z
    .string()
    .url("Link deve ser uma URL válida")
    .optional()
    .or(z.literal("")),
});

export type CreatePartnerLogoInput = z.infer<typeof createPartnerLogoSchema>;

export async function createPartnerLogoAction(
  data: CreatePartnerLogoInput,
): Promise<APIResponse<PartnerLogo>> {
  try {
    const body = createPartnerLogoSchema.parse(data);

    const payload = {
      name: body.name,
      mediaId: body.mediaId,
      ...(body.link && body.link !== "" && { link: body.link }),
    };

    const client = await createAuthenticatedClient();

    const partnerLogo = await post<PartnerLogo>(
      client,
      "/partner-logos",
      payload,
    );

    revalidateTag(TAGS.partnerLogos);
    const pathsToRevalidate = ["/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({
      paths: pathsToRevalidate,
      purgeEverything: true,
    });

    return {
      success: true,
      data: partnerLogo,
      message: "Logo criada com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
