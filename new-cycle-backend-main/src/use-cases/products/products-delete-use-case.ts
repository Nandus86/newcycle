import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import type { ProductsRepository } from "@/repositories/products-repository.ts";

export class ProductDeleteUseCase {
  constructor(private productRepository: ProductsRepository) {}

  async execute(id: string) {
    const productExists = await this.productRepository.findById(id);

    if (!productExists) {
      throw new ResourceNotFoundError();
    }

    await this.productRepository.delete(id);
  }
}
