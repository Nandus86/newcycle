import { PrismaBannersRepository } from "@/repositories/prisma/prisma-banners-repository.ts";
import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { BannerRegisterUseCase } from "@/use-cases/banners/banners-register-use-case.ts";

export function makeBannerRegisterUseCase() {
  const bannersRepository = new PrismaBannersRepository();
  const mediasRepository = new PrismaMediasRepository();
  const bannerRegisterUseCase = new BannerRegisterUseCase(
    bannersRepository,
    mediasRepository,
  );

  return bannerRegisterUseCase;
}
