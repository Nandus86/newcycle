import { GalleryItemsRepository } from "@/repositories/gallery-items-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

interface GalleryDeleteInput {
  id: string;
}

export class GalleryDeleteUseCase {
  constructor(private galleryItemsRepository: GalleryItemsRepository) {}

  async execute({ id }: GalleryDeleteInput): Promise<void> {
    const galleryItem = await this.galleryItemsRepository.findById(id);

    if (!galleryItem) {
      throw new ResourceNotFoundError();
    }

    await this.galleryItemsRepository.delete(id);
  }
}
