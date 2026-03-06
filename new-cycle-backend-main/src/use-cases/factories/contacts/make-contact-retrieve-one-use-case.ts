import { ContactRetrieveOneUseCase } from "@/use-cases/contacts/contacts-retrieve-one-use-case.ts";
import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";

export function makeContactRetrieveOneUseCase() {
  const contactsRepository = new PrismaContactsRepository();
  const contactsRetrieveOneUseCase = new ContactRetrieveOneUseCase(
    contactsRepository,
  );

  return contactsRetrieveOneUseCase;
}
