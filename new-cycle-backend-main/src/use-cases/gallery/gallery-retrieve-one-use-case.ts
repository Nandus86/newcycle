import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import type { GalleryItemsRepository } from "@/repositories/gallery-items-repository.ts";

export class GalleryRetrieveOneUseCase {
  constructor(private galleryItemsRepository: GalleryItemsRepository) {}

  async execute(id: string) {
    const galleryItem = await this.galleryItemsRepository.findById(id);

    if (!galleryItem) {
      throw new ResourceNotFoundError();
    }

    return galleryItem;
  }
}
