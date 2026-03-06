import { Prisma, type Contact } from "@prisma/client";
import { type ContactsRepository } from "@/repositories/contacts-repository.ts";

export class InMemoryContactsRepository implements ContactsRepository {
  public contacts: Contact[] = [];

  async create(data: Prisma.ContactCreateInput) {
    const contact = {
      id: data.id || "contact-1",
      name: data.name as string,
      phone: data.phone as string,
      email: data.email as string,
      address: (data.address as string | null) ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.contacts.push(contact);

    return contact;
  }

  async update(id: string, data: Prisma.ContactUpdateInput) {
    const contactIndex = this.contacts.findIndex(
      (contact) => contact.id === id,
    );

    if (contactIndex === -1) {
      throw new Error("Contact not found");
    }

    const contact = {
      id: "contact-1",
      name: data.name as string,
      phone: data.phone as string,
      email: data.email as string,
      address: (data.address as string | null) ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.contacts[contactIndex] = contact;

    return this.contacts[contactIndex];
  }

  async findMany(
    where?: Prisma.ContactWhereInput,
    orderBy?: Prisma.ContactOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ) {
    let contacts = this.contacts;

    if (where) {
      contacts = contacts.filter((contact) => {
        if (where.name && contact.name !== where.name) {
          return false;
        }

        return true;
      });
    }

    if (orderBy) {
      contacts = contacts.sort((a, b) => {
        if (orderBy.name) {
          return (
            a.name.localeCompare(b.name) * (orderBy.name === "asc" ? 1 : -1)
          );
        }

        if (orderBy.createdAt) {
          return a.createdAt.getTime() - b.createdAt.getTime();
        }

        if (orderBy.updatedAt) {
          return a.updatedAt.getTime() - b.updatedAt.getTime();
        }

        return 0;
      });
    }

    if (skip) {
      contacts = contacts.slice(skip);
    }

    if (take) {
      contacts = contacts.slice(0, take);
    }

    return contacts;
  }

  async findById(id: string) {
    const contact = this.contacts.find((contact) => contact.id === id);

    if (!contact) {
      return null;
    }

    return contact;
  }

  async count(where?: Prisma.ContactWhereInput): Promise<number> {
    let contacts = this.contacts;

    if (where) {
      contacts = contacts.filter((contact) => {
        if (where.name && contact.name !== where.name) {
          return false;
        }

        return true;
      });
    }

    return contacts.length;
  }

  async delete(id: string) {
    const contactIndex = this.contacts.findIndex(
      (contact) => contact.id === id,
    );

    if (contactIndex === -1) {
      throw new Error("Contact not found");
    }

    this.contacts.splice(contactIndex, 1);
  }
}
