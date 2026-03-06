"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, del } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { APIResponse } from "@/types/common";

const deleteSpecificationSchema = z.object({
  id: z.uuid("ID da especificação inválido"),
  productId: z.uuid().optional(), // Para revalidar o produto
});

export type DeleteSpecificationInput = z.infer<
  typeof deleteSpecificationSchema
>;

export async function deleteSpecificationAction(
  data: DeleteSpecificationInput,
): Promise<APIResponse<null>> {
  try {
    const { id } = deleteSpecificationSchema.parse(data);

    const client = await createAuthenticatedClient();

    await del(client, `/product-specifications/${id}`);

    revalidateTag(TAGS.specifications);

    const pathsToRevalidate = ["/admin/products", "/produtos"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    revalidateTag(TAGS.products);

    return {
      success: true,
      data: null,
      message: "Especificação deletada com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
