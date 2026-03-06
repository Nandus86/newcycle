import { BannersRepository } from "@/repositories/banners-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

interface BannerDeleteInput {
  id: string;
}

export class BannerDeleteUseCase {
  constructor(private bannersRepository: BannersRepository) {}

  async execute({ id }: BannerDeleteInput): Promise<void> {
    const banner = await this.bannersRepository.findById(id);

    if (!banner) {
      throw new ResourceNotFoundError();
    }

    await this.bannersRepository.delete(id);
  }
}
