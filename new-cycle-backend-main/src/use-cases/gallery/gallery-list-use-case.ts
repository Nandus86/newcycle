import { type GalleryItemsRepository } from "@/repositories/gallery-items-repository.ts";
import { Prisma } from "@prisma/client";

export class GalleryListUseCase {
  constructor(private galleryItemsRepository: GalleryItemsRepository) {}

  async execute(
    where?: Prisma.GalleryItemWhereInput,
    orderBy?: Prisma.GalleryItemOrderByWithRelationInput,
    take: number = 10,
    skip: number = 0,
  ) {
    const [galleryItems, total] = await Promise.all([
      this.galleryItemsRepository.findMany(where, orderBy, take, skip),
      this.galleryItemsRepository.count(where),
    ]);

    return { galleryItems, total };
  }
}
