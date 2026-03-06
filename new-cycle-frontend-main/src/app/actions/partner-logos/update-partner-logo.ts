"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { createAuthenticatedClient, put } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { TAGS } from "@/lib/api/cache-tags";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { PartnerLogo } from "@/types/partner-logo";
import type { APIResponse } from "@/types/common";

const updatePartnerLogoSchema = z
  .object({
    id: z.string().uuid(),
    name: z.string().min(1).max(255).optional(),
    link: z
      .string()
      .url("Link deve ser uma URL válida")
      .nullable()
      .or(z.literal(""))
      .optional(),
  })
  .refine(
    (data) => data.name !== undefined || data.link !== undefined,
    "Informe nome ou link para atualizar",
  );

export type UpdatePartnerLogoInput = z.infer<typeof updatePartnerLogoSchema>;

export async function updatePartnerLogoAction(
  data: UpdatePartnerLogoInput,
): Promise<APIResponse<PartnerLogo>> {
  try {
    const { id, ...payload } = updatePartnerLogoSchema.parse(data);

    const body = {
      ...(payload.name !== undefined && { name: payload.name }),
      ...(payload.link !== undefined && {
        link: payload.link === "" ? null : payload.link,
      }),
    };

    const client = await createAuthenticatedClient();

    const partnerLogo = await put<PartnerLogo>(
      client,
      `/partner-logos/${id}`,
      body,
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
      message: "Logo atualizada com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
