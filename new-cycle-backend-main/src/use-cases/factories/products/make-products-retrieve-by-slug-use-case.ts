import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { ProductRetrieveBySlugUseCase } from "@/use-cases/products/products-retrieve-by-slug-use-case.ts";

export function makeProductRetrieveBySlugUseCase() {
  const productRepository = new PrismaProductsRepository();
  const productRetrieveBySlugUseCase = new ProductRetrieveBySlugUseCase(
    productRepository,
  );
  return productRetrieveBySlugUseCase;
}
