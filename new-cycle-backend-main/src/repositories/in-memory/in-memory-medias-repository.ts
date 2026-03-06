import { Prisma, type Media, MediaType, MediaStatus } from "@prisma/client";
import { MediasRepository } from "@/repositories/medias-repository.ts";
import { randomUUID } from "node:crypto";

export class InMemoryMediasRepository implements MediasRepository {
  public items: Media[] = [];

  async create(data: Prisma.MediaCreateInput): Promise<Media> {
    const media: Media = {
      id: data.id || randomUUID(),
      bucket: data.bucket,
      key: data.key,
      url: data.url,
      mimeType: data.mimeType,
      isPublic: data.isPublic || true,
      status: data.status || MediaStatus.UPLOADED,
      etag: data.etag || null,
      filename: data.filename || "",
      size: data.size || null,
      width: data.width || null,
      height: data.height || null,
      type: data.type || MediaType.OTHER,
      title: data.title || null,
      description: data.description || null,
      altText: data.altText || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.items.push(media);
    return media;
  }

  async findById(id: string): Promise<Media | null> {
    const media = this.items.find((item) => item.id === id);
    return media || null;
  }

  async findByKey(key: string): Promise<Media | null> {
    const media = this.items.find((item) => item.key === key);
    return media || null;
  }

  async findMany(
    where?: Prisma.MediaWhereInput,
    orderBy?: Prisma.MediaOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<Media[]> {
    let filteredItems = this.items;

    // Filtros básicos
    if (where?.type) {
      filteredItems = filteredItems.filter((item) => item.type === where.type);
    }

    if (
      where?.key &&
      typeof where.key === "object" &&
      "contains" in where.key
    ) {
      const urlFilter = where.key as { contains: string };
      filteredItems = filteredItems.filter((item) =>
        item.key.includes(urlFilter.contains),
      );
    }

    // Ordenação
    if (orderBy?.filename) {
      filteredItems.sort((a, b) => {
        if (orderBy.createdAt === "asc") {
          return a.createdAt.getTime() - b.createdAt.getTime();
        }
        return b.createdAt.getTime() - a.createdAt.getTime();
      });
    }

    // Paginação
    if (skip) {
      filteredItems = filteredItems.slice(skip);
    }
    if (take) {
      filteredItems = filteredItems.slice(0, take);
    }

    return filteredItems;
  }

  async count(where?: Prisma.MediaWhereInput): Promise<number> {
    let filteredItems = this.items;

    // Aplicar os mesmos filtros do findMany
    if (where?.type) {
      filteredItems = filteredItems.filter((item) => item.type === where.type);
    }

    if (
      where?.key &&
      typeof where.key === "object" &&
      "contains" in where.key
    ) {
      const urlFilter = where.key as { contains: string };
      filteredItems = filteredItems.filter((item) =>
        item.key.includes(urlFilter.contains),
      );
    }

    return filteredItems.length;
  }

  async update(id: string, data: Prisma.MediaUpdateInput): Promise<Media> {
    const mediaIndex = this.items.findIndex((item) => item.id === id);

    if (mediaIndex === -1) {
      throw new Error("Media not found");
    }

    const currentMedia = this.items[mediaIndex];
    const updatedMedia: Media = {
      ...currentMedia,
      key: (data.key as string) || currentMedia.key,
      url: (data.url as string) || currentMedia.url,
      type: (data.type as MediaType) || currentMedia.type,
      title: (data.title as string) || currentMedia.title,
      description: (data.description as string) || currentMedia.description,
      altText: (data.altText as string) || currentMedia.altText,
      size: (data.size as string) || currentMedia.size,
      width: (data.width as number) || currentMedia.width,
      height: (data.height as number) || currentMedia.height,
      updatedAt: new Date(),
    };

    this.items[mediaIndex] = updatedMedia;
    return updatedMedia;
  }

  async delete(id: string): Promise<void> {
    const mediaIndex = this.items.findIndex((item) => item.id === id);

    if (mediaIndex === -1) {
      throw new Error("Media not found");
    }

    this.items.splice(mediaIndex, 1);
  }
}
