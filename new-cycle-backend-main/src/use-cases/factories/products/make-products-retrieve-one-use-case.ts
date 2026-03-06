import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { ProductRetrieveOneUseCase } from "@/use-cases/products/products-retrieve-one-use-case.ts";

export function makeProductRetrieveOneUseCase() {
  const productRepository = new PrismaProductsRepository();

  const productRetrieveOneUseCase = new ProductRetrieveOneUseCase(
    productRepository,
  );

  return productRetrieveOneUseCase;
}
