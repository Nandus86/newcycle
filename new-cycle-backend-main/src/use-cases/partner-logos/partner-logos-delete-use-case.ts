import { PartnerLogosRepository } from "@/repositories/partner-logos-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

interface PartnerLogoDeleteInput {
  id: string;
}

export class PartnerLogoDeleteUseCase {
  constructor(private partnerLogosRepository: PartnerLogosRepository) {}

  async execute({ id }: PartnerLogoDeleteInput): Promise<void> {
    const partnerLogo = await this.partnerLogosRepository.findById(id);

    if (!partnerLogo) {
      throw new ResourceNotFoundError();
    }

    await this.partnerLogosRepository.delete(id);
  }
}
