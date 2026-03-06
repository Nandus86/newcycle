import { Prisma } from "@prisma/client";
import { prisma } from "@/config/prisma.ts";
import { type ProductCategoriesRepository } from "@/repositories/product-categories-repository.ts";

export class PrismaProductCategoriesRepository
  implements ProductCategoriesRepository
{
  async create(data: Prisma.ProductCategoryCreateInput) {
    const productCategory = await prisma.productCategory.create({
      data,
    });

    return productCategory;
  }

  async update(id: string, data: Prisma.ProductCategoryUpdateInput) {
    const productCategory = await prisma.productCategory.update({
      where: {
        id,
      },
      data,
    });

    return productCategory;
  }

  async findMany(
    where?: Prisma.ProductCategoryWhereInput,
    orderBy?: Prisma.ProductCategoryOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ) {
    const productCategories = await prisma.productCategory.findMany({
      where,
      orderBy,
      take,
      skip,
    });

    return productCategories;
  }

  async findById(id: string) {
    const productCategory = await prisma.productCategory.findUnique({
      where: {
        id,
      },
    });

    return productCategory;
  }

  async findBySlug(slug: string) {
    const productCategory = await prisma.productCategory.findUnique({
      where: {
        slug,
      },
    });

    return productCategory;
  }

  async count(where?: Prisma.ProductCategoryWhereInput): Promise<number> {
    return await prisma.productCategory.count({ where });
  }

  async delete(id: string) {
    await prisma.productCategory.delete({
      where: {
        id,
      },
    });
  }
}
