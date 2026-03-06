import { Prisma } from "@prisma/client";
import { prisma } from "@/config/prisma.ts";
import { type PartnerLogosRepository } from "@/repositories/partner-logos-repository.ts";

export class PrismaPartnerLogosRepository implements PartnerLogosRepository {
  async create(data: Prisma.PartnerLogoCreateInput) {
    const partnerLogo = await prisma.partnerLogo.create({
      data,
    });

    return partnerLogo;
  }

  async findById(id: string) {
    const partnerLogo = await prisma.partnerLogo.findUnique({
      where: {
        id,
      },
      include: {
        media: true,
      },
    });

    return partnerLogo;
  }

  async findMany(
    where?: Prisma.PartnerLogoWhereInput,
    orderBy?: Prisma.PartnerLogoOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ) {
    const partnerLogos = await prisma.partnerLogo.findMany({
      where,
      orderBy,
      take,
      skip,
      include: {
        media: true,
      },
    });

    return partnerLogos;
  }

  async count(where?: Prisma.PartnerLogoWhereInput) {
    const count = await prisma.partnerLogo.count({
      where,
    });

    return count;
  }

  async update(id: string, data: Prisma.PartnerLogoUpdateInput) {
    const partnerLogo = await prisma.partnerLogo.update({
      where: {
        id,
      },
      data,
      include: {
        media: true,
      },
    });

    return partnerLogo;
  }

  async delete(id: string) {
    await prisma.partnerLogo.delete({
      where: {
        id,
      },
    });
  }
}
