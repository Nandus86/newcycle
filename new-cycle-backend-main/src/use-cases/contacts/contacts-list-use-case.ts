import { type ContactsRepository } from "@/repositories/contacts-repository.ts";
import { Prisma } from "@prisma/client";

export class ContactListUseCase {
  constructor(private contactsRepository: ContactsRepository) {}

  async execute(
    where?: Prisma.ContactWhereInput,
    orderBy?: Prisma.ContactOrderByWithRelationInput,
    take: number = 10,
    skip: number = 0,
  ) {
    const [contacts, total] = await Promise.all([
      this.contactsRepository.findMany(where, orderBy, take, skip),
      this.contactsRepository.count(where),
    ]);

    return { contacts, total };
  }
}
