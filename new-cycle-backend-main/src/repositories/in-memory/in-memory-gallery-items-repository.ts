import { GalleryItem, Prisma } from "@prisma/client";
import { GalleryItemsRepository } from "@/repositories/gallery-items-repository.ts";
import { randomUUID } from "node:crypto";

export class InMemoryGalleryItemsRepository implements GalleryItemsRepository {
  public items: GalleryItem[] = [];

  async create(data: Prisma.GalleryItemCreateInput): Promise<GalleryItem> {
    const galleryItem: GalleryItem = {
      id: randomUUID(),
      name: data.name,
      mediaId:
        typeof data.media === "object" &&
        "connect" in data.media &&
        data.media.connect?.id
          ? data.media.connect.id
          : "",
      link: data.link ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.items.push(galleryItem);

    return galleryItem;
  }

  async findById(id: string): Promise<GalleryItem | null> {
    const galleryItem = this.items.find((item) => item.id === id);

    if (!galleryItem) {
      return null;
    }

    return galleryItem;
  }

  async findMany(
    _where?: Prisma.GalleryItemWhereInput,
    orderBy?: Prisma.GalleryItemOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<GalleryItem[]> {
    let galleryItems = this.items;

    if (orderBy?.createdAt === "desc") {
      galleryItems = galleryItems.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
    } else if (orderBy?.createdAt === "asc") {
      galleryItems = galleryItems.sort(
        (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
      );
    }

    if (skip) {
      galleryItems = galleryItems.slice(skip);
    }

    if (take) {
      galleryItems = galleryItems.slice(0, take);
    }

    return galleryItems;
  }

  async count(where?: Prisma.GalleryItemWhereInput): Promise<number> {
    let galleryItems = this.items;

    if (where) {
      galleryItems = galleryItems.filter(() => true);
    }

    return galleryItems.length;
  }

  async update(
    id: string,
    data: Prisma.GalleryItemUpdateInput,
  ): Promise<GalleryItem> {
    const galleryItemIndex = this.items.findIndex((item) => item.id === id);

    if (galleryItemIndex === -1) {
      throw new Error("GalleryItem not found");
    }

    const galleryItem = this.items[galleryItemIndex];

    const updatedGalleryItem: GalleryItem = {
      ...galleryItem,
      name: (data.name as string | undefined) ?? galleryItem.name,
      link:
        data.link !== undefined
          ? (data.link as string | null)
          : galleryItem.link,
      updatedAt: new Date(),
    };

    this.items[galleryItemIndex] = updatedGalleryItem;

    return updatedGalleryItem;
  }

  async delete(id: string): Promise<void> {
    const galleryItemIndex = this.items.findIndex((item) => item.id === id);

    if (galleryItemIndex === -1) {
      throw new Error("GalleryItem not found");
    }

    this.items.splice(galleryItemIndex, 1);
  }
}
