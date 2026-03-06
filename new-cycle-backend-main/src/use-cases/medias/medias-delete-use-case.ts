import { env } from "@/config/env.ts";
import { s3 } from "@/config/spaces.ts";
import { MediasRepository } from "@/repositories/medias-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { StorageError } from "@/use-cases/errors/storage-error.ts";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";

export class MediaDeleteUseCase {
  constructor(private mediaRepository: MediasRepository) {}

  async execute(id: string): Promise<void> {
    const media = await this.mediaRepository.findById(id);

    if (!media) throw new ResourceNotFoundError();

    const bucket = media.bucket ?? env.SPACES_BUCKET;
    const key = media.key;

    try {
      const command = new DeleteObjectCommand({
        Bucket: bucket,
        Key: key,
      });

      await s3.send(command);
    } catch {
      throw new StorageError();
    }

    await this.mediaRepository.delete(id);
  }
}
