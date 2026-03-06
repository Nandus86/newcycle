import { PrismaProductSpecificationRepository } from "@/repositories/prisma/prisma-product-specification-repository.ts";
import { ProductSpecificationDeleteUseCase } from "@/use-cases/product-specifications/product-specifications-delete-use-case.ts";

export function makeProductSpecificationDeleteUseCase() {
  const productSpecificationRepository =
    new PrismaProductSpecificationRepository();
  const productSpecificationDeleteUseCase =
    new ProductSpecificationDeleteUseCase(productSpecificationRepository);

  return productSpecificationDeleteUseCase;
}
