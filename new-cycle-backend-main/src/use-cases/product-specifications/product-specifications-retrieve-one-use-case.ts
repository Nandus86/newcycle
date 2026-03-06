import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import type { ProductSpecificationsRepository } from "@/repositories/product-specifications-repository.ts";

export class ProductSpecificationRetrieveOneUseCase {
  constructor(
    private productSpecificationRepository: ProductSpecificationsRepository,
  ) {}

  async execute(id: string) {
    const productSpecification =
      await this.productSpecificationRepository.findById(id);

    if (!productSpecification) {
      throw new ResourceNotFoundError();
    }

    return productSpecification;
  }
}
