import { PrismaBannersRepository } from "@/repositories/prisma/prisma-banners-repository.ts";
import { BannerListUseCase } from "@/use-cases/banners/banners-list-use-case.ts";

export function makeBannerListUseCase() {
  const bannersRepository = new PrismaBannersRepository();
  const bannerListUseCase = new BannerListUseCase(bannersRepository);

  return bannerListUseCase;
}
