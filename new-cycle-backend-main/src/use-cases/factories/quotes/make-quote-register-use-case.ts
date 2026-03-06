import { PrismaContactsRepository } from "@/repositories/prisma/prisma-contacts-repository.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { PrismaQuotesRepository } from "@/repositories/prisma/prisma-quotes-repository.ts";
import { QuoteRegisterUseCase } from "@/use-cases/quotes/quotes-register-use-case.ts";

export function makeQuoteRegisterUseCase() {
  const quotesRepository = new PrismaQuotesRepository();
  const productsRepository = new PrismaProductsRepository();
  const contactsRepository = new PrismaContactsRepository();

  const quotesRegisterUseCase = new QuoteRegisterUseCase(
    quotesRepository,
    contactsRepository,
    productsRepository,
  );

  return quotesRegisterUseCase;
}
