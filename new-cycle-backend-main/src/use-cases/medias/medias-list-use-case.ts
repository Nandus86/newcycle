import { type MediasRepository } from "@/repositories/medias-repository.ts";
import { Prisma } from "@prisma/client";

export class MediaListUseCase {
  constructor(private mediaRepository: MediasRepository) {}

  async execute(
    where?: Prisma.MediaWhereInput,
    orderBy?: Prisma.MediaOrderByWithRelationInput,
    take: number = 10,
    skip: number = 0,
  ) {
    const [medias, total] = await Promise.all([
      this.mediaRepository.findMany(where, orderBy, take, skip),
      this.mediaRepository.count(where),
    ]);

    return { medias, total };
  }
}
