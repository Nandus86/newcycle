import { ContactDeleteUseCase } from "@/use-cases/contacts/contacts-delete-use-case.ts";
import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";

export function makeContactDeleteUseCase() {
  const contactsRepository = new PrismaContactsRepository();
  const contactsDeleteUseCase = new ContactDeleteUseCase(contactsRepository);

  return contactsDeleteUseCase;
}
