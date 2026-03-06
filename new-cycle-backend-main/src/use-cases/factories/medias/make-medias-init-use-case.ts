import { MediaInitUseCase } from "@/use-cases/medias/medias-init-use-case.ts";
import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";

export function makeMediaInitUseCase() {
  const mediaRepository = new PrismaMediasRepository();
  const mediaInitUseCase = new MediaInitUseCase(mediaRepository);

  return mediaInitUseCase;
}
