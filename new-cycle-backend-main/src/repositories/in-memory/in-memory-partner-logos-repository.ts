import { PartnerLogo, Prisma } from "@prisma/client";
import { PartnerLogosRepository } from "@/repositories/partner-logos-repository.ts";
import { randomUUID } from "node:crypto";

export class InMemoryPartnerLogosRepository implements PartnerLogosRepository {
  public items: PartnerLogo[] = [];

  async create(data: Prisma.PartnerLogoCreateInput): Promise<PartnerLogo> {
    const partnerLogo: PartnerLogo = {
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

    this.items.push(partnerLogo);

    return partnerLogo;
  }

  async findById(id: string): Promise<PartnerLogo | null> {
    const partnerLogo = this.items.find((item) => item.id === id);

    if (!partnerLogo) {
      return null;
    }

    return partnerLogo;
  }

  async findMany(
    _where?: Prisma.PartnerLogoWhereInput,
    orderBy?: Prisma.PartnerLogoOrderByWithRelationInput,
    take?: number,
    skip?: number,
  ): Promise<PartnerLogo[]> {
    let partnerLogos = this.items;

    if (orderBy?.createdAt === "desc") {
      partnerLogos = partnerLogos.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
    } else if (orderBy?.createdAt === "asc") {
      partnerLogos = partnerLogos.sort(
        (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
      );
    }

    if (skip) {
      partnerLogos = partnerLogos.slice(skip);
    }

    if (take) {
      partnerLogos = partnerLogos.slice(0, take);
    }

    return partnerLogos;
  }

  async count(where?: Prisma.PartnerLogoWhereInput): Promise<number> {
    let partnerLogos = this.items;

    if (where) {
      partnerLogos = partnerLogos.filter(() => true);
    }

    return partnerLogos.length;
  }

  async update(
    id: string,
    data: Prisma.PartnerLogoUpdateInput,
  ): Promise<PartnerLogo> {
    const partnerLogoIndex = this.items.findIndex((item) => item.id === id);

    if (partnerLogoIndex === -1) {
      throw new Error("PartnerLogo not found");
    }

    const partnerLogo = this.items[partnerLogoIndex];

    const updatedPartnerLogo: PartnerLogo = {
      ...partnerLogo,
      name: (data.name as string | undefined) ?? partnerLogo.name,
      link:
        data.link !== undefined
          ? (data.link as string | null)
          : partnerLogo.link,
      updatedAt: new Date(),
    };

    this.items[partnerLogoIndex] = updatedPartnerLogo;

    return updatedPartnerLogo;
  }

  async delete(id: string): Promise<void> {
    const partnerLogoIndex = this.items.findIndex((item) => item.id === id);

    if (partnerLogoIndex === -1) {
      throw new Error("PartnerLogo not found");
    }

    this.items.splice(partnerLogoIndex, 1);
  }
}
