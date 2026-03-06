import { makeContactsCsvExportUseCase } from "@/use-cases/factories/contacts/make-contacts-export-csv-use-case.ts";
import type { FastifyReply, FastifyRequest } from "fastify";

export async function contactsExportCsvController(
  req: FastifyRequest,
  res: FastifyReply,
) {
  try {
    const contactsCsvExportUseCase = makeContactsCsvExportUseCase();

    const { csvContent, filename } = await contactsCsvExportUseCase.execute();

    res.header("Content-Type", "text/csv; charset=utf-8");
    res.header("Content-Disposition", `attachment; filename="${filename}"`);
    res.header("Cache-Control", "no-cache, no-store, must-revalidate");
    res.header("Pragma", "no-cache");
    res.header("Expires", "0");

    return res.status(200).send(csvContent);
  } catch (error) {
    console.error("Erro ao exportar contatos para CSV:", error);

    return res.status(500).send({
      message: "Erro ao exportar contatos para CSV.",
    });
  }
}
