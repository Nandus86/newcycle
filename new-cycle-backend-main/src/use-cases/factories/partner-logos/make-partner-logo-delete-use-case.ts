import { PrismaPartnerLogosRepository } from "@/repositories/prisma/prisma-partner-logos-repository.ts";
import { PartnerLogoDeleteUseCase } from "@/use-cases/partner-logos/partner-logos-delete-use-case.ts";

export function makePartnerLogoDeleteUseCase() {
  const partnerLogosRepository = new PrismaPartnerLogosRepository();
  const partnerLogoDeleteUseCase = new PartnerLogoDeleteUseCase(
    partnerLogosRepository,
  );

  return partnerLogoDeleteUseCase;
}
