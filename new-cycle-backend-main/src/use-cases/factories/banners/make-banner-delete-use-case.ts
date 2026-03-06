import { PrismaBannersRepository } from "@/repositories/prisma/prisma-banners-repository.ts";
import { BannerDeleteUseCase } from "@/use-cases/banners/banners-delete-use-case.ts";

export function makeBannerDeleteUseCase() {
  const bannersRepository = new PrismaBannersRepository();
  const bannerDeleteUseCase = new BannerDeleteUseCase(bannersRepository);

  return bannerDeleteUseCase;
}
