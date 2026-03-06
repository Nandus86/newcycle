import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { MediaRetrieveOneUseCase } from "@/use-cases/medias/medias-retrieve-one-use-case.ts";

export function makeMediaRetrieveOneUseCase() {
  const mediaRepository = new PrismaMediasRepository();
  const mediaRetrieveOneUseCase = new MediaRetrieveOneUseCase(mediaRepository);

  return mediaRetrieveOneUseCase;
}
