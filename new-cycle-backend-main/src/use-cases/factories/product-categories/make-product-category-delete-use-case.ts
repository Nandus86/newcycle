import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";
import { ProductCategoryDeleteUseCase } from "@/use-cases/product-categories/product-categories-delete-use-case.ts";

export function makeProductCategoryDeleteUseCase() {
  const productCategoryRepository = new PrismaProductCategoriesRepository();
  const productCategoriesDeleteUseCase = new ProductCategoryDeleteUseCase(
    productCategoryRepository,
  );

  return productCategoriesDeleteUseCase;
}
