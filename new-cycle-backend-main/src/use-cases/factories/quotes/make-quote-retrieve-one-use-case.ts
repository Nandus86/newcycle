import { PrismaQuotesRepository } from "@/repositories/prisma/prisma-quotes-repository.ts";
import { QuoteRetrieveOneUseCase } from "@/use-cases/quotes/quotes-retrieve-one-use-case.ts";

export function makeQuoteRetrieveOneUseCase() {
  const quotesRepository = new PrismaQuotesRepository();
  const quotesRetrieveOneUseCase = new QuoteRetrieveOneUseCase(
    quotesRepository,
  );

  return quotesRetrieveOneUseCase;
}
