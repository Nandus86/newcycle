import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";
import { ContactsCsvExportUseCase } from "@/use-cases/contacts/contacts-export-csv-use-case.ts";

export function makeContactsCsvExportUseCase() {
  const contactsRepository = new PrismaContactsRepository();
  const useCase = new ContactsCsvExportUseCase(contactsRepository);

  return useCase;
}
