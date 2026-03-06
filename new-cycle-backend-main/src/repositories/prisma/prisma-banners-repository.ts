import { Prisma } from "@prisma/client";
import { prisma } from "@/config/prisma.ts";
import { type BannersRepository } from "@/repositories/banners-repository.ts";

export class PrismaBannersRepository implements BannersRepository {
  async create(data: Prisma.BannerCreateInput) {
    const banner = await prisma.banner.create({
      data,
    });

    return banner;
  }

  async findById(id: string) {
    const banner = await prisma.banner.findUnique({
      where: {
        id,
      },
      include: {
        media: true,
      },
    });

    return banner;
  }

  async findMany(
    where?: Prisma.BannerWhereInput,
    orderBy?: Prisma.BannerOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ) {
    const banners = await prisma.banner.findMany({
      where,
      orderBy,
      take,
      skip,
      include: {
        media: true,
      },
    });

    return banners;
  }

  async count(where?: Prisma.BannerWhereInput) {
    const count = await prisma.banner.count({
      where,
    });

    return count;
  }

  async update(id: string, data: Prisma.BannerUpdateInput) {
    const banner = await prisma.banner.update({
      where: {
        id,
      },
      data,
      include: {
        media: true,
      },
    });

    return banner;
  }

  async delete(id: string) {
    await prisma.banner.delete({
      where: {
        id,
      },
    });
  }
}
