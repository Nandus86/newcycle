import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { ProductListUseCase } from "@/use-cases/products/products-list-use-case.ts";

export function makeProductListUseCase() {
  const productRepository = new PrismaProductsRepository();

  const productListUseCase = new ProductListUseCase(productRepository);

  return productListUseCase;
}
