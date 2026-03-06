import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import type { ProductsRepository } from "@/repositories/products-repository.ts";

export class ProductRetrieveOneUseCase {
  constructor(private productRepository: ProductsRepository) {}

  async execute(id: string) {
    const product = await this.productRepository.findById(id);

    if (!product) {
      throw new ResourceNotFoundError();
    }

    return product;
  }
}
