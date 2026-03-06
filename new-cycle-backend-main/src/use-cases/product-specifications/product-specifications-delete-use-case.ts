import type { ProductSpecificationsRepository } from "@/repositories/product-specifications-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

export class ProductSpecificationDeleteUseCase {
  constructor(
    private productSpecificationRepository: ProductSpecificationsRepository,
  ) {}

  async execute(id: string) {
    const productSpecificationExists =
      await this.productSpecificationRepository.findById(id);

    if (!productSpecificationExists) {
      throw new ResourceNotFoundError();
    }

    await this.productSpecificationRepository.delete(id);
  }
}
