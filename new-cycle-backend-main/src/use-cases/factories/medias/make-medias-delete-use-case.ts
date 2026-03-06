import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { MediaDeleteUseCase } from "@/use-cases/medias/medias-delete-use-case.ts";

export function makeMediaDeleteUseCase() {
  const mediaRepository = new PrismaMediasRepository();
  const mediaDeleteUseCase = new MediaDeleteUseCase(mediaRepository);

  return mediaDeleteUseCase;
}
