import { PrismaPartnerLogosRepository } from "@/repositories/prisma/prisma-partner-logos-repository.ts";
import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { PartnerLogoRegisterUseCase } from "@/use-cases/partner-logos/partner-logos-register-use-case.ts";

export function makePartnerLogoRegisterUseCase() {
  const partnerLogosRepository = new PrismaPartnerLogosRepository();
  const mediasRepository = new PrismaMediasRepository();

  const partnerLogoRegisterUseCase = new PartnerLogoRegisterUseCase(
    partnerLogosRepository,
    mediasRepository,
  );

  return partnerLogoRegisterUseCase;
}
