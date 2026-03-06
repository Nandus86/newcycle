import { type BannersRepository } from "@/repositories/banners-repository.ts";
import { Prisma } from "@prisma/client";

export class BannerListUseCase {
  constructor(private bannerRepository: BannersRepository) {}

  async execute(
    where?: Prisma.BannerWhereInput,
    orderBy?: Prisma.BannerOrderByWithRelationInput,
    take: number = 10,
    skip: number = 0,
  ) {
    const [banners, total] = await Promise.all([
      this.bannerRepository.findMany(where, orderBy, take, skip),
      this.bannerRepository.count(where),
    ]);

    return { banners, total };
  }
}
