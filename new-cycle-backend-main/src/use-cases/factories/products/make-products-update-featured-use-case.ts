import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { ProductUpdateFeaturedUseCase } from "@/use-cases/products/products-update-featured-use-case.ts";

export function makeProductUpdateFeaturedUseCase() {
  const productRepository = new PrismaProductsRepository();

  const productUpdateFeaturedUseCase = new ProductUpdateFeaturedUseCase(
    productRepository,
  );

  return productUpdateFeaturedUseCase;
}
