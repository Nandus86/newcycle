import { Prisma, type ProductCategory } from "@prisma/client";

interface ProductCategoriesRepository {
  create(data: Prisma.ProductCategoryCreateInput): Promise<ProductCategory>;
  update(
    id: string,
    data: Prisma.ProductCategoryUpdateInput,
  ): Promise<ProductCategory>;
  findById(id: string): Promise<ProductCategory | null>;
  findBySlug(slug: string): Promise<ProductCategory | null>;
  findMany(
    where?: Prisma.ProductCategoryWhereInput,
    orderBy?: Prisma.ProductCategoryOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<ProductCategory[]>;
  count(where?: Prisma.ProductCategoryWhereInput): Promise<number>;
  delete(id: string): Promise<void>;
}

export { ProductCategoriesRepository };
