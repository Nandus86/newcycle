import { PrismaGalleryItemsRepository } from "@/repositories/prisma/prisma-gallery-items-repository.ts";
import { GalleryDeleteUseCase } from "@/use-cases/gallery/gallery-delete-use-case.ts";

export function makeGalleryDeleteUseCase() {
  const galleryItemsRepository = new PrismaGalleryItemsRepository();
  const galleryDeleteUseCase = new GalleryDeleteUseCase(galleryItemsRepository);

  return galleryDeleteUseCase;
}
