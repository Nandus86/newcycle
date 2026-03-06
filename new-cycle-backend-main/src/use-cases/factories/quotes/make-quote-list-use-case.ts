import { PrismaQuotesRepository } from "@/repositories/prisma/prisma-quotes-repository.ts";
import { QuoteListUseCase } from "@/use-cases/quotes/quotes-list-use-case.ts";

export function makeQuoteListUseCase() {
  const quotesRepository = new PrismaQuotesRepository();
  const quotesListUseCase = new QuoteListUseCase(quotesRepository);

  return quotesListUseCase;
}
