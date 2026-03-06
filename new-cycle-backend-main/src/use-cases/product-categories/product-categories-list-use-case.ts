import { type ProductCategoriesRepository } from "@/repositories/product-categories-repository.ts";
import { Prisma } from "@prisma/client";

export class ProductCategoryListUseCase {
  constructor(private productCategoryRepository: ProductCategoriesRepository) {}

  async execute(
    where?: Prisma.ProductCategoryWhereInput,
    orderBy?: Prisma.ProductCategoryOrderByWithRelationInput,
    take: number = 10,
    skip: number = 0,
  ) {
    const [productCategories, total] = await Promise.all([
      this.productCategoryRepository.findMany(where, orderBy, take, skip),
      this.productCategoryRepository.count(where),
    ]);

    return { productCategories, total };
  }
}
