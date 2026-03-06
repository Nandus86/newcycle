import { type Banner } from "@prisma/client";
import { BannersRepository } from "@/repositories/banners-repository.ts";
import type { MediasRepository } from "@/repositories/medias-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

interface BannerRegisterInput {
  mediaId: string;
  link?: string;
}

export class BannerRegisterUseCase {
  constructor(
    private bannersRepository: BannersRepository,
    private mediaRepository: MediasRepository,
  ) {}

  async execute(data: BannerRegisterInput): Promise<Banner> {
    const media = await this.mediaRepository.findById(data.mediaId);

    if (!media) {
      throw new ResourceNotFoundError();
    }

    const banner = await this.bannersRepository.create({
      media: { connect: { id: data.mediaId } },
      link: data.link,
    });

    return banner;
  }
}
