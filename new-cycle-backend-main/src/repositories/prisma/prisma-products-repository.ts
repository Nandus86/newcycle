import { Prisma } from "@prisma/client";
import { prisma } from "@/config/prisma.ts";
import {
  productInclude,
  type ProductPayload,
  type ProductsRepository,
} from "../products-repository.ts";
import { transformProductToPayload } from "@/utils/transform-product-payload.ts";

export class PrismaProductsRepository implements ProductsRepository {
  async create(data: Prisma.ProductCreateInput) {
    const product = await prisma.product.create({
      data,
    });

    return product;
  }

  async findById(id: string): Promise<ProductPayload | null> {
    const product = await prisma.product.findUnique({
      where: { id },
      include: productInclude,
    });

    if (!product) {
      return null;
    }

    return transformProductToPayload(product);
  }

  async findBySlug(slug: string): Promise<ProductPayload | null> {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: productInclude,
    });

    if (!product) {
      return null;
    }

    return transformProductToPayload(product);
  }

  async findMany(
    where?: Prisma.ProductWhereInput,
    orderBy?: Prisma.ProductOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<ProductPayload[]> {
    const products = await prisma.product.findMany({
      where,
      orderBy,
      take,
      skip,
      include: productInclude,
    });

    return products.map(transformProductToPayload);
  }

  async count(where?: Prisma.ProductWhereInput): Promise<number> {
    return await prisma.product.count({ where });
  }

  async update(id: string, data: Prisma.ProductUpdateInput) {
    const product = await prisma.product.update({
      where: { id },
      data,
    });

    return product;
  }

  async delete(id: string): Promise<void> {
    await prisma.product.delete({
      where: { id },
    });
  }
}
