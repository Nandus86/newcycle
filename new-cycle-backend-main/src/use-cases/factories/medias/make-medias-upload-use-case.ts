import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { MediaUploadUseCase } from "@/use-cases/medias/medias-upload-use-case.ts";

export function makeMediaUploadUseCase() {
  const mediaRepository = new PrismaMediasRepository();
  const mediaUploadUseCase = new MediaUploadUseCase(mediaRepository);

  return mediaUploadUseCase;
}
