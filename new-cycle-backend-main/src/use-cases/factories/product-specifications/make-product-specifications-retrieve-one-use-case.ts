import { PrismaProductSpecificationRepository } from "@/repositories/prisma/prisma-product-specification-repository.ts";
import { ProductSpecificationRetrieveOneUseCase } from "@/use-cases/product-specifications/product-specifications-retrieve-one-use-case.ts";

export function makeProductSpecificationRetrieveOneUseCase() {
  const productSpecificationRepository =
    new PrismaProductSpecificationRepository();
  const productSpecificationRetrieveOneUseCase =
    new ProductSpecificationRetrieveOneUseCase(productSpecificationRepository);

  return productSpecificationRetrieveOneUseCase;
}
