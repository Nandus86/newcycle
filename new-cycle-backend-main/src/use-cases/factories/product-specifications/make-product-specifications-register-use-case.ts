import { PrismaProductSpecificationRepository } from "@/repositories/prisma/prisma-product-specification-repository.ts";
import { PrismaProductsRepository } from "@/repositories/prisma/prisma-products-repository.ts";
import { ProductSpecificationRegisterUseCase } from "@/use-cases/product-specifications/product-specifications-register-use-case.ts";

export function makeProductSpecificationRegisterUseCase() {
  const productSpecificationRepository =
    new PrismaProductSpecificationRepository();
  const productsRepository = new PrismaProductsRepository();
  const productSpecificationRegisterUseCase =
    new ProductSpecificationRegisterUseCase(
      productSpecificationRepository,
      productsRepository,
    );

  return productSpecificationRegisterUseCase;
}
