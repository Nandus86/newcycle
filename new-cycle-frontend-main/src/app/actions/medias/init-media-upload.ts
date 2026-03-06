"use server";

import { z } from "zod";
import { createAuthenticatedClient, post } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { MediaInitResponse } from "@/types/media";
import type { APIResponse } from "@/types/common";

const initMediaUploadSchema = z.object({
  filename: z.string().min(1, "Nome do arquivo é obrigatório").max(255),
  mimeType: z.string().min(1, "Tipo de mime é obrigatório").max(255),
  isPublic: z.boolean(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});

export type InitMediaUploadInput = z.infer<typeof initMediaUploadSchema>;

export async function initMediaUploadAction(
  data: InitMediaUploadInput,
): Promise<APIResponse<MediaInitResponse>> {
  try {
    const body = initMediaUploadSchema.parse(data);

    const client = await createAuthenticatedClient();

    const response = await post<MediaInitResponse>(
      client,
      "/medias/init",
      body,
    );

    return {
      success: true,
      data: response,
      message: "Upload inicializado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
