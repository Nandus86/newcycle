import { ProductCategoryListUseCase } from "@/use-cases/product-categories/product-categories-list-use-case.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";

export function makeProductCategoryListUseCase() {
  const productCategoryRepository = new PrismaProductCategoriesRepository();
  const productCategoriesListUseCase = new ProductCategoryListUseCase(
    productCategoryRepository,
  );

  return productCategoriesListUseCase;
}
