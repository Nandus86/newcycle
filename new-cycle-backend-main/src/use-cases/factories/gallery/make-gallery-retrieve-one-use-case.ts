import { PrismaGalleryItemsRepository } from "@/repositories/prisma/prisma-gallery-items-repository.ts";
import { GalleryRetrieveOneUseCase } from "@/use-cases/gallery/gallery-retrieve-one-use-case.ts";

export function makeGalleryRetrieveOneUseCase() {
  const galleryItemsRepository = new PrismaGalleryItemsRepository();
  const galleryRetrieveOneUseCase = new GalleryRetrieveOneUseCase(
    galleryItemsRepository,
  );

  return galleryRetrieveOneUseCase;
}
