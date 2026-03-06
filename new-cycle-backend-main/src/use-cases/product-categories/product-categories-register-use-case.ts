import { type ProductCategoriesRepository } from "@/repositories/product-categories-repository.ts";
import { Prisma } from "@prisma/client";
import { ProductCategoryAlreadyExistsError } from "../errors/product-category-already-exists-error.ts";

export class ProductCategoryRegisterUseCase {
  constructor(private productCategoryRepository: ProductCategoriesRepository) {}

  async execute(data: Prisma.ProductCategoryCreateInput) {
    const productCategoryWithSameSlug =
      await this.productCategoryRepository.findBySlug(data.slug);

    if (productCategoryWithSameSlug) {
      throw new ProductCategoryAlreadyExistsError();
    }

    const productCategory = await this.productCategoryRepository.create(data);

    return productCategory;
  }
}
