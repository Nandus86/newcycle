import { type PartnerLogo } from "@prisma/client";
import { PartnerLogosRepository } from "@/repositories/partner-logos-repository.ts";
import type { MediasRepository } from "@/repositories/medias-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

interface PartnerLogoRegisterInput {
  name: string;
  mediaId: string;
  link?: string;
}

export class PartnerLogoRegisterUseCase {
  constructor(
    private partnerLogosRepository: PartnerLogosRepository,
    private mediasRepository: MediasRepository,
  ) {}

  async execute(data: PartnerLogoRegisterInput): Promise<PartnerLogo> {
    const media = await this.mediasRepository.findById(data.mediaId);

    if (!media) {
      throw new ResourceNotFoundError();
    }

    const partnerLogo = await this.partnerLogosRepository.create({
      name: data.name,
      media: { connect: { id: data.mediaId } },
      link: data.link,
    });

    return partnerLogo;
  }
}
