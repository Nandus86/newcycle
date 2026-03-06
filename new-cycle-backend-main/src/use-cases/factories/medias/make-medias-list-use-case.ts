import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { MediaListUseCase } from "@/use-cases/medias/medias-list-use-case.ts";

export function makeMediaListUseCase() {
  const mediaRepository = new PrismaMediasRepository();
  const mediaListUseCase = new MediaListUseCase(mediaRepository);

  return mediaListUseCase;
}
