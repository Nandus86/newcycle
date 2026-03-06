import { Prisma } from "@prisma/client";
import { prisma } from "@/config/prisma.ts";
import type { ProductSpecificationsRepository } from "../product-specifications-repository.ts";

export class PrismaProductSpecificationRepository
  implements ProductSpecificationsRepository
{
  async create(data: Prisma.ProductSpecificationCreateInput) {
    const productSpecification = await prisma.productSpecification.create({
      data,
    });

    return productSpecification;
  }

  async update(id: string, data: Prisma.ProductSpecificationUpdateInput) {
    const productSpecification = await prisma.productSpecification.update({
      where: {
        id,
      },
      data,
    });

    return productSpecification;
  }

  async findMany(
    where?: Prisma.ProductSpecificationWhereInput,
    orderBy?: Prisma.ProductSpecificationOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ) {
    const productSpecifications = await prisma.productSpecification.findMany({
      where,
      orderBy,
      take,
      skip,
    });

    return productSpecifications;
  }

  async findById(id: string) {
    const productSpecification = await prisma.productSpecification.findUnique({
      where: {
        id,
      },
    });

    return productSpecification;
  }

  async count(where?: Prisma.ProductSpecificationWhereInput): Promise<number> {
    return await prisma.productSpecification.count({ where });
  }

  async delete(id: string) {
    await prisma.productSpecification.delete({
      where: {
        id,
      },
    });
  }
}
