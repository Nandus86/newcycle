import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { ProductCategoriesRepository } from "@/repositories/product-categories-repository.ts";

export class ProductCategoryRetrieveOneUseCase {
  constructor(private productCategoryRepository: ProductCategoriesRepository) {}

  async execute(id: string) {
    const productCategory = await this.productCategoryRepository.findById(id);

    if (!productCategory) {
      throw new ResourceNotFoundError();
    }

    return productCategory;
  }
}
