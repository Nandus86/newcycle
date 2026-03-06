"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type {
  PartnerLogo,
  PartnerLogoDetailResponse,
} from "@/types/partner-logo";
import type { APIResponse } from "@/types/common";

const getPartnerLogoSchema = z.object({
  id: z.string().uuid("ID do logo inválido"),
});

export type GetPartnerLogoInput = z.infer<typeof getPartnerLogoSchema>;

export async function getPartnerLogoAction(
  data: GetPartnerLogoInput,
): Promise<APIResponse<PartnerLogo>> {
  try {
    const { id } = getPartnerLogoSchema.parse(data);

    const client = await createServerClient();

    const response = await get<PartnerLogoDetailResponse>(
      client,
      `/partner-logos/${id}`,
    );

    return {
      success: true,
      data: response.partnerLogo,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
