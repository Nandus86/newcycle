import { type ProductCategoriesRepository } from "@/repositories/product-categories-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

export class ProductCategoryDeleteUseCase {
  constructor(private productCategoryRepository: ProductCategoriesRepository) {}

  async execute(id: string) {
    const productExists = await this.productCategoryRepository.findById(id);

    if (!productExists) {
      throw new ResourceNotFoundError();
    }

    await this.productCategoryRepository.delete(id);
  }
}
