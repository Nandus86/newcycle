import { type Product, type Status } from "@prisma/client";
import { ProductsRepository } from "@/repositories/products-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

export class ProductUpdateStatusUseCase {
  constructor(private productsRepository: ProductsRepository) {}

  async execute(id: string, status: Status): Promise<Product> {
    const productExists = await this.productsRepository.findById(id);

    if (!productExists) {
      throw new ResourceNotFoundError();
    }

    const updatedProduct = await this.productsRepository.update(id, { status });

    return updatedProduct;
  }
}
