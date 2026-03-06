import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { ProductUpdateUseCase } from "@/use-cases/products/products-update-use-case.ts";

export function makeProductUpdateUseCase() {
  const productRepository = new PrismaProductsRepository();
  const categoryRepository = new PrismaProductCategoriesRepository();
  const mediaRepository = new PrismaMediasRepository();

  const productUpdateUseCase = new ProductUpdateUseCase(
    productRepository,
    categoryRepository,
    mediaRepository,
  );

  return productUpdateUseCase;
}
