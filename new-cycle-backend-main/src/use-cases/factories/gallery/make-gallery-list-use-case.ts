import { PrismaGalleryItemsRepository } from "@/repositories/prisma/prisma-gallery-items-repository.ts";
import { GalleryListUseCase } from "@/use-cases/gallery/gallery-list-use-case.ts";

export function makeGalleryListUseCase() {
  const galleryItemsRepository = new PrismaGalleryItemsRepository();
  const galleryListUseCase = new GalleryListUseCase(galleryItemsRepository);

  return galleryListUseCase;
}
