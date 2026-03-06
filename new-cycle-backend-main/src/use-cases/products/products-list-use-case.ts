import type { ProductsRepository } from "@/repositories/products-repository.ts";
import { Prisma } from "@prisma/client";

export class ProductListUseCase {
  constructor(private productRepository: ProductsRepository) {}

  async execute(
    where?: Prisma.ProductWhereInput,
    orderBy?: Prisma.ProductOrderByWithRelationInput,
    take: number = 10,
    skip: number = 0,
  ) {
    const [products, total] = await Promise.all([
      this.productRepository.findMany(where, orderBy, take, skip),
      this.productRepository.count(where),
    ]);

    return { products, total };
  }
}
