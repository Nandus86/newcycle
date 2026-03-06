"use server";

import { removeAuthToken } from "@/lib/api/jwt-auth";
import { handleActionError } from "@/lib/api/errors";
import type { APIResponse } from "@/types/common";

export async function logoutAction(): Promise<APIResponse<null>> {
  try {
    await removeAuthToken();

    return {
      success: true,
      data: null,
      message: "Logout realizado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
