import { PrismaQuotesRepository } from "@/repositories/prisma/prisma-quotes-repository.ts";
import { QuoteDeleteUseCase } from "@/use-cases/quotes/quotes-delete-use-case.ts";

export function makeQuoteDeleteUseCase() {
  const quotesRepository = new PrismaQuotesRepository();
  const quotesDeleteUseCase = new QuoteDeleteUseCase(quotesRepository);

  return quotesDeleteUseCase;
}
