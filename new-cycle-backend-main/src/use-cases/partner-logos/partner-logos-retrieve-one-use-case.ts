import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import type { PartnerLogosRepository } from "@/repositories/partner-logos-repository.ts";

export class PartnerLogoRetrieveOneUseCase {
  constructor(private partnerLogosRepository: PartnerLogosRepository) {}

  async execute(id: string) {
    const partnerLogo = await this.partnerLogosRepository.findById(id);

    if (!partnerLogo) {
      throw new ResourceNotFoundError();
    }

    return partnerLogo;
  }
}
