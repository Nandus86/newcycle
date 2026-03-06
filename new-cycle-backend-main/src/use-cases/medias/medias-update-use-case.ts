import { type MediasRepository } from "@/repositories/medias-repository.ts";
import { Prisma } from "@prisma/client";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

export class MediaUpdateUseCase {
  constructor(private mediaRepository: MediasRepository) {}

  async execute(id: string, data: Prisma.MediaUpdateInput) {
    const mediaExists = await this.mediaRepository.findById(id);

    if (!mediaExists) {
      throw new ResourceNotFoundError();
    }

    const media = await this.mediaRepository.update(id, {
      title: data.title,
      description: data.description,
      altText: data.altText,
      width: data.width,
      height: data.height,
    });

    return media;
  }
}
