"use server";

import { z } from "zod";
import { revalidatePath, revalidateTag } from "next/cache";
import { TAGS } from "@/lib/api/cache-tags";
import { createAuthenticatedClient, del } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import { purgeCloudflareCache } from "@/lib/cache/purge-cloudflare";
import type { APIResponse } from "@/types/common";

const deleteContactSchema = z.object({
  id: z.uuid("ID do contato inválido"),
});

export type DeleteContactInput = z.infer<typeof deleteContactSchema>;

export async function deleteContactAction(
  data: DeleteContactInput,
): Promise<APIResponse<null>> {
  try {
    const { id } = deleteContactSchema.parse(data);

    const client = await createAuthenticatedClient();

    await del(client, `/contacts/${id}`);

    revalidateTag(TAGS.contacts);

    const pathsToRevalidate = ["/admin/contacts"];
    pathsToRevalidate.forEach((path) => revalidatePath(path));
    await purgeCloudflareCache({ paths: pathsToRevalidate });

    return {
      success: true,
      data: null,
      message: "Contato deletado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
