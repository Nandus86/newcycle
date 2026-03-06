"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, del } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { APIResponse } from "@/types/common";

const deleteCategorySchema = z.object({
  id: z.uuid("ID da categoria inválido"),
});

export type DeleteCategoryInput = z.infer<typeof deleteCategorySchema>;

export async function deleteCategoryAction(
  data: DeleteCategoryInput,
): Promise<APIResponse<null>> {
  try {
    const { id } = deleteCategorySchema.parse(data);

    const client = await createAuthenticatedClient();

    await del(client, `/product-categories/${id}`);

    revalidateTag(TAGS.categories);

    const pathsToRevalidate = ["/admin/products", "/admin/categories", "/"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: null,
      message: "Categoria deletada com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
