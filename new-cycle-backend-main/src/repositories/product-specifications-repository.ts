import { Prisma, type ProductSpecification } from "@prisma/client";

export interface ProductSpecificationsRepository {
  create(
    data: Prisma.ProductSpecificationCreateInput,
  ): Promise<ProductSpecification>;
  findById(id: string): Promise<ProductSpecification | null>;
  findMany(
    where?: Prisma.ProductSpecificationWhereInput,
    orderBy?: Prisma.ProductSpecificationOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<ProductSpecification[]>;
  count(where?: Prisma.ProductSpecificationWhereInput): Promise<number>;
  update(
    id: string,
    data: Prisma.ProductSpecificationUpdateInput,
  ): Promise<ProductSpecification>;
  delete(id: string): Promise<void>;
}
