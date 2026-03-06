import { type ProductCategoriesRepository } from "@/repositories/product-categories-repository.ts";
import { Prisma } from "@prisma/client";
import { ProductCategoryAlreadyExistsError } from "../errors/product-category-already-exists-error.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

export class ProductCategoryUpdateUseCase {
  constructor(private productCategoryRepository: ProductCategoriesRepository) {}

  async execute(id: string, data: Prisma.ProductCategoryUpdateInput) {
    const productExists = await this.productCategoryRepository.findById(id);

    if (!productExists) {
      throw new ResourceNotFoundError();
    }

    if (data.slug && data.slug !== productExists.slug) {
      const productCategoryWithSameSlug =
        await this.productCategoryRepository.findBySlug(data.slug as string);

      if (productCategoryWithSameSlug) {
        throw new ProductCategoryAlreadyExistsError();
      }
    }

    const productCategory = await this.productCategoryRepository.update(
      id,
      data,
    );

    return productCategory;
  }
}
