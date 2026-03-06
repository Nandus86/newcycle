import { type Banner } from "@prisma/client";
import { BannersRepository } from "@/repositories/banners-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

interface BannerUpdateInput {
  id: string;
  link?: string | null;
}

export class BannerUpdateUseCase {
  constructor(private bannersRepository: BannersRepository) {}

  async execute(data: BannerUpdateInput): Promise<Banner> {
    const banner = await this.bannersRepository.findById(data.id);

    if (!banner) {
      throw new ResourceNotFoundError();
    }

    const updatedBanner = await this.bannersRepository.update(data.id, {
      link: data.link !== undefined ? data.link : banner.link,
    });

    return updatedBanner;
  }
}
