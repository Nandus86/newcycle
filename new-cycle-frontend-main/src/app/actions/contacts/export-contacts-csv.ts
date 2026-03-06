"use server";

import { createAuthenticatedClient, getText } from "@/lib/api/http-client";
import { handleActionError } from "@/lib/api/errors";
import type { APIResponse } from "@/types/common";

export async function exportContactsCSVAction(): Promise<APIResponse<string>> {
  try {
    const client = await createAuthenticatedClient();

    const csvData = await getText(client, "/contacts/export/csv");

    return {
      success: true,
      data: csvData,
      message: "CSV exportado com sucesso",
    };
  } catch (error) {
    return handleActionError(error);
  }
}
