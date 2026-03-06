import { Prisma, type Media } from "@prisma/client";

export interface MediasRepository {
  create(data: Prisma.MediaCreateInput): Promise<Media>;
  findById(id: string): Promise<Media | null>;
  findByKey(key: string): Promise<Media | null>;
  findMany(
    where?: Prisma.MediaWhereInput,
    orderBy?: Prisma.MediaOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<Media[]>;
  count(where?: Prisma.MediaWhereInput): Promise<number>;
  update(id: string, data: Prisma.MediaUpdateInput): Promise<Media>;
  delete(id: string): Promise<void>;
}
