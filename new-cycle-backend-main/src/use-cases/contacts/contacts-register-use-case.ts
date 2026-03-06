import { type ContactsRepository } from "@/repositories/contacts-repository.ts";
import { Prisma } from "@prisma/client";

export class ContactRegisterUseCase {
  constructor(private contactsRepository: ContactsRepository) {}

  async execute(data: Prisma.ContactCreateInput) {
    const contact = await this.contactsRepository.create(data);
    return contact;
  }
}
