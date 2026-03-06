import { ProductCategoriesRepository } from "@/repositories/product-categories-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

export class ProductCategoryRetrieveBySlugUseCase {
  constructor(private productCategoryRepository: ProductCategoriesRepository) {}

  async execute(slug: string) {
    const productCategory =
      await this.productCategoryRepository.findBySlug(slug);

    if (!productCategory) {
      throw new ResourceNotFoundError();
    }

    return productCategory;
  }
}
