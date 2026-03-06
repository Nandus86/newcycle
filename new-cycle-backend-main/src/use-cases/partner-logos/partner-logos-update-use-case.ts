import { PartnerLogosRepository } from "@/repositories/partner-logos-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

interface PartnerLogoUpdateInput {
  id: string;
  name?: string;
  link?: string | null;
}

export class PartnerLogoUpdateUseCase {
  constructor(private partnerLogosRepository: PartnerLogosRepository) {}

  async execute(data: PartnerLogoUpdateInput) {
    const partnerLogo = await this.partnerLogosRepository.findById(data.id);

    if (!partnerLogo) {
      throw new ResourceNotFoundError();
    }

    const updatedPartnerLogo = await this.partnerLogosRepository.update(
      data.id,
      {
        name: data.name ?? partnerLogo.name,
        link:
          data.link !== undefined
            ? data.link
            : (partnerLogo.link as string | null),
      },
    );

    return updatedPartnerLogo;
  }
}
