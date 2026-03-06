import { Banner, Prisma } from "@prisma/client";
import { BannersRepository } from "@/repositories/banners-repository.ts";
import { randomUUID } from "node:crypto";

export class InMemoryBannersRepository implements BannersRepository {
  public items: Banner[] = [];

  async create(data: Prisma.BannerCreateInput): Promise<Banner> {
    const banner: Banner = {
      id: randomUUID(),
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

    this.items.push(banner);

    return banner;
  }

  async findById(id: string): Promise<Banner | null> {
    const banner = this.items.find((item) => item.id === id);

    if (!banner) {
      return null;
    }

    return banner;
  }

  async findMany(
    _where?: Prisma.BannerWhereInput,
    orderBy?: Prisma.BannerOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<Banner[]> {
    let banners = this.items;

    if (orderBy?.createdAt === "desc") {
      banners = banners.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
    } else if (orderBy?.createdAt === "asc") {
      banners = banners.sort(
        (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
      );
    }

    if (skip) {
      banners = banners.slice(skip);
    }

    if (take) {
      banners = banners.slice(0, take);
    }

    return banners;
  }

  async count(where?: Prisma.BannerWhereInput): Promise<number> {
    let banners = this.items;

    if (where) {
      // Apply filters if needed in the future
      banners = banners.filter(() => true);
    }

    return banners.length;
  }

  async update(id: string, data: Prisma.BannerUpdateInput): Promise<Banner> {
    const bannerIndex = this.items.findIndex((item) => item.id === id);

    if (bannerIndex === -1) {
      throw new Error("Banner not found");
    }

    const banner = this.items[bannerIndex];

    const updatedBanner: Banner = {
      ...banner,
      link:
        data.link !== undefined ? (data.link as string | null) : banner.link,
      updatedAt: new Date(),
    };

    this.items[bannerIndex] = updatedBanner;

    return updatedBanner;
  }

  async delete(id: string): Promise<void> {
    const bannerIndex = this.items.findIndex((item) => item.id === id);

    if (bannerIndex === -1) {
      throw new Error("Banner not found");
    }

    this.items.splice(bannerIndex, 1);
  }
}
