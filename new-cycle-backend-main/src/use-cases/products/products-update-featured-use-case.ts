import { type Product } from "@prisma/client";
import { ProductsRepository } from "@/repositories/products-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

export class ProductUpdateFeaturedUseCase {
  constructor(private productsRepository: ProductsRepository) {}

  async execute(id: string, isFeatured: boolean): Promise<Product> {
    const productExists = await this.productsRepository.findById(id);

    if (!productExists) {
      throw new ResourceNotFoundError();
    }

    const updatedProduct = await this.productsRepository.update(id, {
      isFeatured,
    });

    return updatedProduct;
  }
}
