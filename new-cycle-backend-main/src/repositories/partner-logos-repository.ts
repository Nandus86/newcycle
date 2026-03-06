import { Prisma, type PartnerLogo } from "@prisma/client";

export interface PartnerLogosRepository {
  create(data: Prisma.PartnerLogoCreateInput): Promise<PartnerLogo>;
  findById(id: string): Promise<PartnerLogo | null>;
  findMany(
    where?: Prisma.PartnerLogoWhereInput,
    orderBy?: Prisma.PartnerLogoOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<PartnerLogo[]>;
  count(where?: Prisma.PartnerLogoWhereInput): Promise<number>;
  update(id: string, data: Prisma.PartnerLogoUpdateInput): Promise<PartnerLogo>;
  delete(id: string): Promise<void>;
}
