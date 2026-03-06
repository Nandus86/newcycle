import { type GalleryItem } from "@prisma/client";
import { GalleryItemsRepository } from "@/repositories/gallery-items-repository.ts";
import type { MediasRepository } from "@/repositories/medias-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

interface GalleryRegisterInput {
  name: string;
  mediaId: string;
  link?: string;
}

export class GalleryRegisterUseCase {
  constructor(
    private galleryItemsRepository: GalleryItemsRepository,
    private mediasRepository: MediasRepository,
  ) {}

  async execute(data: GalleryRegisterInput): Promise<GalleryItem> {
    const media = await this.mediasRepository.findById(data.mediaId);

    if (!media) {
      throw new ResourceNotFoundError();
    }

    const galleryItem = await this.galleryItemsRepository.create({
      name: data.name,
      media: { connect: { id: data.mediaId } },
      link: data.link,
    });

    return galleryItem;
  }
}
