import { PrismaBannersRepository } from "@/repositories/prisma/prisma-banners-repository.ts";
import { BannerUpdateUseCase } from "@/use-cases/banners/banners-update-use-case.ts";

export function makeBannerUpdateUseCase() {
  const bannersRepository = new PrismaBannersRepository();
  const bannerUpdateUseCase = new BannerUpdateUseCase(bannersRepository);

  return bannerUpdateUseCase;
}
