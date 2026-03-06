"use server";

import { z } from "zod";
import { createServerClient, get } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { PartnerLogoListResponse } from "@/types/partner-logo";
import type { APIResponse } from "@/types/common";

const listPartnerLogosSchema = z.object({
  orderByCreatedAt: z.enum(["asc", "desc"]).optional(),
  take: z.coerce.number().int().positive().optional(),
  skip: z.coerce.number().int().min(0).optional(),
});

export type ListPartnerLogosInput = z.infer<typeof listPartnerLogosSchema>;

export async function listPartnerLogosAction(
  params: ListPartnerLogosInput = {},
): Promise<APIResponse<PartnerLogoListResponse>> {
  try {
    const validParams = listPartnerLogosSchema.parse(params);

    const client = await createServerClient();

    const response = await get<PartnerLogoListResponse>(
      client,
      "/partner-logos",
      {
        params: validParams,
      },
    );

    return {
      success: true,
      data: response,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
