import { ContactUpdateUseCase } from "@/use-cases/contacts/contacts-update-use-case.ts";
import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";

export function makeContactUpdateUseCase() {
  const contactsRepository = new PrismaContactsRepository();
  const contactsUpdateUseCase = new ContactUpdateUseCase(contactsRepository);

  return contactsUpdateUseCase;
}
