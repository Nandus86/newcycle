import type { ProductSpecificationsRepository } from "@/repositories/product-specifications-repository.ts";
import { Prisma } from "@prisma/client";

export class ProductSpecificationListUseCase {
  constructor(
    private productSpecificationRepository: ProductSpecificationsRepository,
  ) {}

  async execute(
    where?: Prisma.ProductSpecificationWhereInput,
    orderBy?: Prisma.ProductSpecificationOrderByWithRelationInput,
    take: number = 10,
    skip: number = 0,
  ) {
    const [productSpecifications, total] = await Promise.all([
      this.productSpecificationRepository.findMany(where, orderBy, take, skip),
      this.productSpecificationRepository.count(where),
    ]);

    return { productSpecifications, total };
  }
}
