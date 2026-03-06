import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { PrismaQuotesRepository } from "@/repositories/prisma/prisma-quotes-repository.ts";
import { QuoteUpdateUseCase } from "@/use-cases/quotes/quotes-update-use-case.ts";

export function makeQuoteUpdateUseCase() {
  const quotesRepository = new PrismaQuotesRepository();
  const productsRepository = new PrismaProductsRepository();
  const contactsRepository = new PrismaContactsRepository();

  const quotesUpdateUseCase = new QuoteUpdateUseCase(
    quotesRepository,
    contactsRepository,
    productsRepository,
  );

  return quotesUpdateUseCase;
}
