import { GalleryItemsRepository } from "@/repositories/gallery-items-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

interface GalleryUpdateInput {
  id: string;
  name?: string;
  link?: string | null;
}

export class GalleryUpdateUseCase {
  constructor(private galleryItemsRepository: GalleryItemsRepository) {}

  async execute(data: GalleryUpdateInput) {
    const galleryItem = await this.galleryItemsRepository.findById(data.id);

    if (!galleryItem) {
      throw new ResourceNotFoundError();
    }

    const updatedGalleryItem = await this.galleryItemsRepository.update(
      data.id,
      {
        name: data.name ?? galleryItem.name,
        link:
          data.link !== undefined
            ? data.link
            : (galleryItem.link as string | null),
      },
    );

    return updatedGalleryItem;
  }
}
