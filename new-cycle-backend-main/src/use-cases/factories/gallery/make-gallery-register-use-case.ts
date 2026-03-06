import { PrismaGalleryItemsRepository } from "@/repositories/prisma/prisma-gallery-items-repository.ts";
import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { GalleryRegisterUseCase } from "@/use-cases/gallery/gallery-register-use-case.ts";

export function makeGalleryRegisterUseCase() {
  const galleryItemsRepository = new PrismaGalleryItemsRepository();
  const mediasRepository = new PrismaMediasRepository();

  const galleryRegisterUseCase = new GalleryRegisterUseCase(
    galleryItemsRepository,
    mediasRepository,
  );

  return galleryRegisterUseCase;
}
