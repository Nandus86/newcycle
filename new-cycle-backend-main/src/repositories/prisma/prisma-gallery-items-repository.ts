import { Prisma } from "@prisma/client";
import { prisma } from "@/config/prisma.ts";
import { type GalleryItemsRepository } from "@/repositories/gallery-items-repository.ts";

export class PrismaGalleryItemsRepository implements GalleryItemsRepository {
  async create(data: Prisma.GalleryItemCreateInput) {
    const galleryItem = await prisma.galleryItem.create({
      data,
    });

    return galleryItem;
  }

  async findById(id: string) {
    const galleryItem = await prisma.galleryItem.findUnique({
      where: { id },
      include: { media: true },
    });

    return galleryItem;
  }

  async findMany(
    where?: Prisma.GalleryItemWhereInput,
    orderBy?: Prisma.GalleryItemOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ) {
    const galleryItems = await prisma.galleryItem.findMany({
      where,
      orderBy,
      take,
      skip,
      include: { media: true },
    });

    return galleryItems;
  }

  async count(where?: Prisma.GalleryItemWhereInput) {
    const count = await prisma.galleryItem.count({ where });
    return count;
  }

  async update(id: string, data: Prisma.GalleryItemUpdateInput) {
    const galleryItem = await prisma.galleryItem.update({
      where: { id },
      data,
      include: { media: true },
    });

    return galleryItem;
  }

  async delete(id: string) {
    await prisma.galleryItem.delete({ where: { id } });
  }
}
