import { ContactRegisterUseCase } from "@/use-cases/contacts/contacts-register-use-case.ts";
import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";

export function makeContactRegisterUseCase() {
  const contactsRepository = new PrismaContactsRepository();
  const contactsRegisterUseCase = new ContactRegisterUseCase(
    contactsRepository,
  );

  return contactsRegisterUseCase;
}
