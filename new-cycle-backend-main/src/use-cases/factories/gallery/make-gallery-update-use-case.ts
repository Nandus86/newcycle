import { PrismaGalleryItemsRepository } from "@/repositories/prisma/prisma-gallery-items-repository.ts";
import { GalleryUpdateUseCase } from "@/use-cases/gallery/gallery-update-use-case.ts";

export function makeGalleryUpdateUseCase() {
  const galleryItemsRepository = new PrismaGalleryItemsRepository();
  const galleryUpdateUseCase = new GalleryUpdateUseCase(galleryItemsRepository);

  return galleryUpdateUseCase;
}
