import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";
import { ContactListUseCase } from "@/use-cases/contacts/contacts-list-use-case.ts";

export function makeContactListUseCase() {
  const contactsRepository = new PrismaContactsRepository();
  const contactsListUseCase = new ContactListUseCase(contactsRepository);

  return contactsListUseCase;
}
