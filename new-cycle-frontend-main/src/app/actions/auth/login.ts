"use server";

import { z } from "zod";
import { createServerClient, post } from "@/lib/api/http-client";
import { setAuthToken } from "@/lib/api/jwt-auth";
import { handleActionError } from "@/lib/api/errors";
import type { AuthResponse } from "@/types/user";
import type { APIResponse } from "@/types/common";

const loginSchema = z.object({
  email: z.email("Email inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export async function loginAction(
  data: LoginInput,
): Promise<APIResponse<{ token: string }>> {
  try {
    const body = loginSchema.parse(data);

    const client = createServerClient();

    const response = await post<AuthResponse>(client, "/sessions", body);

    await setAuthToken(response.token);

    return {
      success: true,
      data: { token: response.token },
      message: "Login realizado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
