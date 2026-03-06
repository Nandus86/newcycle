import { ProductCategoryRetrieveOneUseCase } from "@/use-cases/product-categories/product-categories-retrieve-one-use-case.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";

export function makeProductCategoryRetrieveOneUseCase() {
  const productCategoryRepository = new PrismaProductCategoriesRepository();
  const productCategoryRetrieveOneUseCase =
    new ProductCategoryRetrieveOneUseCase(productCategoryRepository);

  return productCategoryRetrieveOneUseCase;
}
