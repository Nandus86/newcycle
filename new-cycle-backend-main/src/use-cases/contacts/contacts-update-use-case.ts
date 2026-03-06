import { type ContactsRepository } from "@/repositories/contacts-repository.ts";
import { Prisma } from "@prisma/client";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

export class ContactUpdateUseCase {
  constructor(private contactsRepository: ContactsRepository) {}

  async execute(id: string, data: Prisma.ContactUpdateInput) {
    const contactExists = await this.contactsRepository.findById(id);

    if (!contactExists) {
      throw new ResourceNotFoundError();
    }

    const contact = await this.contactsRepository.update(id, data);

    return contact;
  }
}
