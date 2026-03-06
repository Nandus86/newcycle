import { Prisma, type Quote } from "@prisma/client";

export type QuotePayload = Quote & {
  contact: {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    address: string | null;
    createdAt: Date;
    updatedAt: Date;
  } | null;
  items: Array<{
    id: string;
    product?: {
      id: string;
      name: string;
      slug: string;
    };
    quantity: number;
    createdAt: Date;
    updatedAt: Date;
  }>;
};

export interface QuotesRepository {
  create(data: Prisma.QuoteCreateInput): Promise<Quote>;
  findById(id: string): Promise<QuotePayload | null>;
  findMany(
    where?: Prisma.QuoteWhereInput,
    orderBy?: Prisma.QuoteOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<QuotePayload[]>;
  count(where?: Prisma.QuoteWhereInput): Promise<number>;
  update(id: string, data: Prisma.QuoteUpdateInput): Promise<Quote>;
  delete(id: string): Promise<void>;
}

export const quotesInclude = {
  contact: {
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      address: true,
      createdAt: true,
      updatedAt: true,
    },
  },
  items: {
    select: {
      id: true,
      quantity: true,
      createdAt: true,
      updatedAt: true,
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
  },
};

export type QuotesWithRelation = Prisma.QuoteGetPayload<{
  include: typeof quotesInclude;
}>;
