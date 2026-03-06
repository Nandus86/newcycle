import { ProductCategoryUpdateUseCase } from "@/use-cases/product-categories/product-categories-update-use-case.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";

export function makeProductCategoryUpdateUseCase() {
  const productCategoryRepository = new PrismaProductCategoriesRepository();
  const productCategoryUpdateUseCase = new ProductCategoryUpdateUseCase(
    productCategoryRepository,
  );

  return productCategoryUpdateUseCase;
}
