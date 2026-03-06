import { MediaUpdateUseCase } from "@/use-cases/medias/medias-update-use-case.ts";
import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";

export function makeMediaUpdateUseCase() {
  const mediaRepository = new PrismaMediasRepository();
  const mediaUpdateUseCase = new MediaUpdateUseCase(mediaRepository);

  return mediaUpdateUseCase;
}
