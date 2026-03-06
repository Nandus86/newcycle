import { PrismaPartnerLogosRepository } from "@/repositories/prisma/prisma-partner-logos-repository.ts";
import { PartnerLogoRetrieveOneUseCase } from "@/use-cases/partner-logos/partner-logos-retrieve-one-use-case.ts";

export function makePartnerLogoRetrieveOneUseCase() {
  const partnerLogosRepository = new PrismaPartnerLogosRepository();
  const partnerLogoRetrieveOneUseCase = new PartnerLogoRetrieveOneUseCase(
    partnerLogosRepository,
  );

  return partnerLogoRetrieveOneUseCase;
}
