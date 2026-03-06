"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, put } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { User, UserDetailResponse } from "@/types/user";
import type { APIResponse } from "@/types/common";

const updateUserSchema = z.object({
  id: z.uuid("ID do usuário inválido"),
  name: z.string().optional(),
  email: z.email().optional(),
  password: z.string().min(6).optional(),
  oldPassword: z.string().min(6).optional(),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;

export async function updateUserAction(
  data: UpdateUserInput,
): Promise<APIResponse<User>> {
  try {
    const { id, ...body } = updateUserSchema.parse(data);

    const client = await createAuthenticatedClient();

    const response = await put<UserDetailResponse>(
      client,
      `/users/${id}`,
      body,
    );

    revalidateTag(TAGS.users);

    const pathsToRevalidate = ["/admin/users"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: response.user,
      message: "Usuário atualizado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
