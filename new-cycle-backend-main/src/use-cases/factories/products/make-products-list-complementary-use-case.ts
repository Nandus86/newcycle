import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { ProductListComplementaryUseCase } from "@/use-cases/products/products-list-complementary-use-case.ts";

export function makeProductsListComplementaryUseCase() {
  const productsRepository = new PrismaProductsRepository();
  const complementaryListUseCase = new ProductListComplementaryUseCase(
    productsRepository,
  );

  return complementaryListUseCase;
}
