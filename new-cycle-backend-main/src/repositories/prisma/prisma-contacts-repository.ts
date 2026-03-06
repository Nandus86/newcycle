import { Prisma, type Contact } from "@prisma/client";
import { prisma } from "@/config/prisma.ts";
import { ContactsRepository } from "@/repositories/contacts-repository.ts";

export class PrismaContactsRepository implements ContactsRepository {
  async create(data: Prisma.ContactCreateInput): Promise<Contact> {
    const contact = await prisma.contact.create({
      data,
    });
    return contact;
  }

  async findById(id: string): Promise<Contact | null> {
    const contact = await prisma.contact.findUnique({
      where: { id },
    });
    return contact;
  }

  async findMany(
    where?: Prisma.ContactWhereInput,
    orderBy?: Prisma.ContactOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<Contact[]> {
    const contacts = await prisma.contact.findMany({
      where,
      orderBy,
      take,
      skip,
    });
    return contacts;
  }

  async count(where?: Prisma.ContactWhereInput): Promise<number> {
    return await prisma.contact.count({ where });
  }

  async update(id: string, data: Prisma.ContactUpdateInput): Promise<Contact> {
    const contact = await prisma.contact.update({
      where: { id },
      data,
    });
    return contact;
  }

  async delete(id: string): Promise<void> {
    await prisma.contact.delete({
      where: { id },
    });
  }
}
