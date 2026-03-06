import { Prisma, type Quote } from "@prisma/client";
import { prisma } from "@/config/prisma.ts";
import {
  quotesInclude,
  type QuotePayload,
  type QuotesRepository,
} from "../quotes-repository.ts";
import { transformQuotePayload } from "@/utils/transform-quote-payload.ts";

export class PrismaQuotesRepository implements QuotesRepository {
  async create(data: Prisma.QuoteCreateInput): Promise<Quote> {
    const quote = await prisma.quote.create({
      data,
    });
    return quote;
  }

  async findById(id: string): Promise<QuotePayload | null> {
    const quote = await prisma.quote.findUnique({
      where: { id },
      include: quotesInclude,
    });

    if (!quote) {
      return null;
    }

    return transformQuotePayload(quote);
  }

  async findMany(
    where?: Prisma.QuoteWhereInput,
    orderBy?: Prisma.QuoteOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<QuotePayload[]> {
    const quotes = await prisma.quote.findMany({
      where,
      orderBy,
      take,
      skip,
      include: quotesInclude,
    });

    return quotes.map(transformQuotePayload);
  }

  async count(where?: Prisma.QuoteWhereInput): Promise<number> {
    return await prisma.quote.count({ where });
  }

  async update(id: string, data: Prisma.QuoteUpdateInput): Promise<Quote> {
    const quote = await prisma.quote.update({
      where: { id },
      data,
    });
    return quote;
  }

  async delete(id: string): Promise<void> {
    await prisma.quote.delete({
      where: { id },
    });
  }
}
