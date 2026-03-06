import { PrismaBannersRepository } from "@/repositories/prisma/prisma-banners-repository.ts";
import { BannerRetrieveOneUseCase } from "@/use-cases/banners/banners-retrieve-one-use-case.ts";

export function makeBannerRetrieveOneUseCase() {
  const bannerRepository = new PrismaBannersRepository();

  const bannerRetrieveOneUseCase = new BannerRetrieveOneUseCase(
    bannerRepository,
  );

  return bannerRetrieveOneUseCase;
}
