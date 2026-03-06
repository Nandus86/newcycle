import { type PartnerLogosRepository } from "@/repositories/partner-logos-repository.ts";
import { Prisma } from "@prisma/client";

export class PartnerLogoListUseCase {
  constructor(private partnerLogosRepository: PartnerLogosRepository) {}

  async execute(
    where?: Prisma.PartnerLogoWhereInput,
    orderBy?: Prisma.PartnerLogoOrderByWithRelationInput,
    take: number = 10,
    skip: number = 0,
  ) {
    const [partnerLogos, total] = await Promise.all([
      this.partnerLogosRepository.findMany(where, orderBy, take, skip),
      this.partnerLogosRepository.count(where),
    ]);

    return { partnerLogos, total };
  }
}
