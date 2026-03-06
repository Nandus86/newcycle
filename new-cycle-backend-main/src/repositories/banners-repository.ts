import { Prisma, type Banner } from "@prisma/client";

export interface BannersRepository {
  create(data: Prisma.BannerCreateInput): Promise<Banner>;
  findById(id: string): Promise<Banner | null>;
  findMany(
    where?: Prisma.BannerWhereInput,
    orderBy?: Prisma.BannerOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<Banner[]>;
  count(where?: Prisma.BannerWhereInput): Promise<number>;
  update(id: string, data: Prisma.BannerUpdateInput): Promise<Banner>;
  delete(id: string): Promise<void>;
}
