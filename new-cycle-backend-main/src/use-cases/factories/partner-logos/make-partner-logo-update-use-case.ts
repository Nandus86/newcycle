import { PrismaPartnerLogosRepository } from "@/repositories/prisma/prisma-partner-logos-repository.ts";
import { PartnerLogoUpdateUseCase } from "@/use-cases/partner-logos/partner-logos-update-use-case.ts";

export function makePartnerLogoUpdateUseCase() {
  const partnerLogosRepository = new PrismaPartnerLogosRepository();
  const partnerLogoUpdateUseCase = new PartnerLogoUpdateUseCase(
    partnerLogosRepository,
  );

  return partnerLogoUpdateUseCase;
}
