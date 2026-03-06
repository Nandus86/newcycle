import { type Media } from "@prisma/client";
import { MediasRepository } from "@/repositories/medias-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

export class MediaRetrieveOneUseCase {
  constructor(private mediaRepository: MediasRepository) {}

  async execute(id: string): Promise<Media> {
    const media = await this.mediaRepository.findById(id);

    if (!media) {
      throw new ResourceNotFoundError();
    }

    return media;
  }
}
