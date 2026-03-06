"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, post } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { User, UserDetailResponse } from "@/types/user";
import type { APIResponse } from "@/types/common";

const createUserSchema = z.object({
  name: z.string(),
  email: z.email("E-mail inválido"),
  password: z.string().min(6),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;

export async function createUserAction(
  data: CreateUserInput,
): Promise<APIResponse<User>> {
  try {
    const body = createUserSchema.parse(data);

    const client = await createAuthenticatedClient();

    const response = await post<UserDetailResponse>(client, "/users", body);

    revalidateTag(TAGS.users);

    const pathsToRevalidate = ["/admin/users"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: response.user,
      message: "Usuário criado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
