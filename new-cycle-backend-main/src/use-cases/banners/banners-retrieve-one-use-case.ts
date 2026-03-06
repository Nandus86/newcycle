import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import type { BannersRepository } from "@/repositories/banners-repository.ts";

export class BannerRetrieveOneUseCase {
  constructor(private bannerRepository: BannersRepository) {}

  async execute(id: string) {
    const banner = await this.bannerRepository.findById(id);

    if (!banner) {
      throw new ResourceNotFoundError();
    }

    return banner;
  }
}
