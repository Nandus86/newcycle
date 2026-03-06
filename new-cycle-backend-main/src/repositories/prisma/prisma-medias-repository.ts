import { Prisma, type Media } from "@prisma/client";
import { prisma } from "@/config/prisma.ts";
import { MediasRepository } from "@/repositories/medias-repository.ts";

export class PrismaMediasRepository implements MediasRepository {
  async create(data: Prisma.MediaCreateInput): Promise<Media> {
    const media = await prisma.media.create({
      data,
    });
    return media;
  }

  async findById(id: string): Promise<Media | null> {
    const media = await prisma.media.findUnique({
      where: { id },
    });
    return media;
  }

  async findByKey(key: string): Promise<Media | null> {
    const media = await prisma.media.findFirst({
      where: { key },
    });
    return media;
  }

  async findMany(
    where?: Prisma.MediaWhereInput,
    orderBy?: Prisma.MediaOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<Media[]> {
    const medias = await prisma.media.findMany({
      where,
      orderBy,
      take,
      skip,
    });
    return medias;
  }

  async count(where?: Prisma.MediaWhereInput): Promise<number> {
    return await prisma.media.count({ where });
  }

  async update(id: string, data: Prisma.MediaUpdateInput): Promise<Media> {
    const media = await prisma.media.update({
      where: { id },
      data,
    });
    return media;
  }

  async delete(id: string): Promise<void> {
    await prisma.media.delete({
      where: { id },
    });
  }
}
