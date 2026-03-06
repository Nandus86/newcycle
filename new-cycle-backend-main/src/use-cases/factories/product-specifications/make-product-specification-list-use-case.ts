import { PrismaProductSpecificationRepository } from "@/repositories/prisma/prisma-product-specification-repository.ts";
import { ProductSpecificationListUseCase } from "@/use-cases/product-specifications/product-specifications-list-use-case.ts";

export function makeProductSpecificationListUseCase() {
  const productSpecificationRepository =
    new PrismaProductSpecificationRepository();
  const productSpecificationListUseCase = new ProductSpecificationListUseCase(
    productSpecificationRepository,
  );

  return productSpecificationListUseCase;
}
