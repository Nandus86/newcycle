import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";
import { ProductCategoryRetrieveBySlugUseCase } from "@/use-cases/product-categories/product-categories-retrieve-by-slug-use-case.ts";

export function makeProductCategoryRetrieveBySlugUseCase() {
  const productCategoryRepository = new PrismaProductCategoriesRepository();
  const productCategoryRetrieveBySlugUseCase =
    new ProductCategoryRetrieveBySlugUseCase(productCategoryRepository);

  return productCategoryRetrieveBySlugUseCase;
}
