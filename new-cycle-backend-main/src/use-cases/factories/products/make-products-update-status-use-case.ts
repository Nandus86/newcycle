import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { ProductUpdateStatusUseCase } from "@/use-cases/products/products-update-status-use-case.ts";

export function makeProductUpdateStatusUseCase() {
  const productRepository = new PrismaProductsRepository();

  const productUpdateStatusUseCase = new ProductUpdateStatusUseCase(
    productRepository,
  );

  return productUpdateStatusUseCase;
}
