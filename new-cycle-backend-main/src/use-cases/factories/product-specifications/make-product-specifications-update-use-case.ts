import { PrismaProductSpecificationRepository } from "@/repositories/prisma/prisma-product-specification-repository.ts";
import { ProductSpecificationUpdateUseCase } from "@/use-cases/product-specifications/product-specifications-update-use-case.ts";

export function makeProductSpecificationUpdateUseCase() {
  const productSpecificationRepository =
    new PrismaProductSpecificationRepository();
  const productSpecificationUpdateUseCase =
    new ProductSpecificationUpdateUseCase(productSpecificationRepository);

  return productSpecificationUpdateUseCase;
}
