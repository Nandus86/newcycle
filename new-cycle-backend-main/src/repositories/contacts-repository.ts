import { Prisma, type Contact } from "@prisma/client";

export interface ContactsRepository {
  create(data: Prisma.ContactCreateInput): Promise<Contact>;
  findById(id: string): Promise<Contact | null>;
  findMany(
    where?: Prisma.ContactWhereInput,
    orderBy?: Prisma.ContactOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<Contact[]>;
  count(where?: Prisma.ContactWhereInput): Promise<number>;
  update(id: string, data: Prisma.ContactUpdateInput): Promise<Contact>;
  delete(id: string): Promise<void>;
}
