import { Prisma, type GalleryItem } from "@prisma/client";

export interface GalleryItemsRepository {
  create(data: Prisma.GalleryItemCreateInput): Promise<GalleryItem>;
  findById(id: string): Promise<GalleryItem | null>;
  findMany(
    where?: Prisma.GalleryItemWhereInput,
    orderBy?: Prisma.GalleryItemOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<GalleryItem[]>;
  count(where?: Prisma.GalleryItemWhereInput): Promise<number>;
  update(id: string, data: Prisma.GalleryItemUpdateInput): Promise<GalleryItem>;
  delete(id: string): Promise<void>;
}
