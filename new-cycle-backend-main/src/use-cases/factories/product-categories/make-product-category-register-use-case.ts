import { ProductCategoryRegisterUseCase } from "@/use-cases/product-categories/product-categories-register-use-case.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";

export function makeProductCategoryRegisterUseCase() {
  const productCategoryRepository = new PrismaProductCategoriesRepository();
  const productCategoriesRegisterUseCase = new ProductCategoryRegisterUseCase(
    productCategoryRepository,
  );

  return productCategoriesRegisterUseCase;
}
