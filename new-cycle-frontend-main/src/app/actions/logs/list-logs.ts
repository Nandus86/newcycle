"use server";

import { z } from "zod";
import { createAuthenticatedClient } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { APIResponse } from "@/types/common";
import type { AuditLogsListResponse } from "@/types/log";

const listAuditLogsSchema = z.object({
  resourceType: z
    .enum([
      "user",
      "product",
      "product-category",
      "product-specification",
      "contact",
      "media",
      "post",
      "quote",
      "banner",
      "gallery",
      "partner-logo",
    ])
    .optional(),
  action: z
    .enum(["CREATE", "UPDATE", "DELETE", "STATUS_UPDATE", "FEATURED_UPDATE"])
    .optional(),
  resourceId: z.string().optional(),
  userId: z.string().uuid().optional(),
  take: z.coerce.number().int().positive().optional(),
  skip: z.coerce.number().int().min(0).optional(),
});

export type ListAuditLogsInput = z.infer<typeof listAuditLogsSchema>;

export async function listAuditLogsAction(
  params: ListAuditLogsInput = {},
): Promise<APIResponse<AuditLogsListResponse>> {
  try {
    const validParams = listAuditLogsSchema.parse(params);

    const client = await createAuthenticatedClient();

    const response = await client.get<AuditLogsListResponse>("/logs", {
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
