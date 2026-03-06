import { Media, MediaStatus, MediaType } from "@prisma/client";
import { HeadObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from "@/config/spaces.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import { FileUploadError } from "../errors/file-upload-error.ts";
import { StorageError } from "../errors/storage-error.ts";
import type { MediasRepository } from "@/repositories/medias-repository.ts";
import { getMediaType } from "@/utils/media-helpers.ts";

export class MediaUploadUseCase {
  constructor(private mediaRepository: MediasRepository) {}

  async execute(mediaId: string): Promise<Media> {
    const media = await this.mediaRepository.findById(mediaId);

    if (!media) {
      throw new ResourceNotFoundError();
    }

    if (media.status !== MediaStatus.PENDING) {
      throw new FileUploadError(
        `Media is not in pending status. Current status: ${media.status}`,
      );
    }

    try {
      const headCommand = new HeadObjectCommand({
        Bucket: media.bucket,
        Key: media.key,
      });

      const headResponse = await s3.send(headCommand);

      const updatedMedia = await this.mediaRepository.update(mediaId, {
        size: headResponse.ContentLength
          ? String(headResponse.ContentLength)
          : null,
        etag: headResponse.ETag || null,
        type: headResponse.ContentType
          ? getMediaType(headResponse.ContentType)
          : MediaType.OTHER,
        status: MediaStatus.UPLOADED,
      });

      if (!updatedMedia) {
        throw new ResourceNotFoundError();
      }

      return updatedMedia;
    } catch (error) {
      if (
        error instanceof ResourceNotFoundError ||
        error instanceof FileUploadError
      ) {
        throw error;
      }

      throw new StorageError();
    }
  }
}
