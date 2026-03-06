import { Prisma } from "@prisma/client";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import type { ProductSpecificationsRepository } from "@/repositories/product-specifications-repository.ts";

export class ProductSpecificationUpdateUseCase {
  constructor(
    private productSpecificationRepository: ProductSpecificationsRepository,
  ) {}

  async execute(id: string, data: Prisma.ProductSpecificationUpdateInput) {
    const productSpecificationExists =
      await this.productSpecificationRepository.findById(id);

    if (!productSpecificationExists) {
      throw new ResourceNotFoundError();
    }

    const productSpecification =
      await this.productSpecificationRepository.update(id, {
        ...data,
      });

    return productSpecification;
  }
}
