"use server";

import { handleActionError } from "@/lib/api/errors";
import type { User, UserDetailResponse } from "@/types/user";
import type { APIResponse } from "@/types/common";
import { createAuthenticatedClient, get } from "@/lib/api/http-client";

export async function getCurrentUserAction(): Promise<APIResponse<User>> {
  try {
    const client = await createAuthenticatedClient();

    const response = await get<UserDetailResponse>(client, "/me");

    return {
      success: true,
      data: response.user,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
