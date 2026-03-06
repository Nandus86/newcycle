import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { ProductDeleteUseCase } from "@/use-cases/products/products-delete-use-case.ts";

export function makeProductDeleteUseCase() {
  const productRepository = new PrismaProductsRepository();

  const productDeleteUseCase = new ProductDeleteUseCase(productRepository);

  return productDeleteUseCase;
}
