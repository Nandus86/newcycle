import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { PrismaProductCategoriesRepository } from "@/repositories/prisma/prisma-product-categories-repository.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { ProductRegisterUseCase } from "@/use-cases/products/products-register-use-case.ts";

export function makeProductRegisterUseCase() {
  const productRepository = new PrismaProductsRepository();
  const categoryRepository = new PrismaProductCategoriesRepository();
  const mediaRepository = new PrismaMediasRepository();

  const productRegisterUseCase = new ProductRegisterUseCase(
    productRepository,
    categoryRepository,
    mediaRepository,
  );

  return productRegisterUseCase;
}
