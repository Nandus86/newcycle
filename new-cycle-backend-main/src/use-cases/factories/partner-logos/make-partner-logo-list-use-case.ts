import { PrismaPartnerLogosRepository } from "@/repositories/prisma/prisma-partner-logos-repository.ts";
import { PartnerLogoListUseCase } from "@/use-cases/partner-logos/partner-logos-list-use-case.ts";

export function makePartnerLogoListUseCase() {
  const partnerLogosRepository = new PrismaPartnerLogosRepository();
  const partnerLogoListUseCase = new PartnerLogoListUseCase(
    partnerLogosRepository,
  );

  return partnerLogoListUseCase;
}
