import type { QuotesRepository } from "@/repositories/quotes-repository.ts";
import { Prisma } from "@prisma/client";

export class QuoteListUseCase {
  constructor(private quotesRepository: QuotesRepository) {}

  async execute(
    where?: Prisma.QuoteWhereInput,
    orderBy?: Prisma.QuoteOrderByWithRelationInput,
    take: number = 10,
    skip: number = 0,
  ) {
    const [quotes, total] = await Promise.all([
      this.quotesRepository.findMany(where, orderBy, take, skip),
      this.quotesRepository.count(where),
    ]);

    return { quotes, total };
  }
}
