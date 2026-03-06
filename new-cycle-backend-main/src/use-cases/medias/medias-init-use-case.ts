import { type Media } from "@prisma/client";
import { MediasRepository } from "@/repositories/medias-repository.ts";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { env } from "@/config/env.ts";
import { s3 } from "@/config/spaces.ts";
import { generateMediaUrl } from "@/utils/media-helpers.ts";
import { FileUploadError } from "../errors/file-upload-error.ts";
import { MediaStatus } from "@prisma/client";

interface MediaInitRequest {
  key: string;
  filename: string;
  mimeType: string;
  isPublic?: boolean;
  width?: number;
  height?: number;
}

interface MediaInitResponse {
  id: string;
  key: string;
  url: string;
  headers: Record<string, string>;
}

export class MediaInitUseCase {
  private readonly PRESIGNED_URL_EXPIRATION = 60 * 5; // 5 minutes
  private readonly PUBLIC_CACHE_CONTROL = "max-age=31536000, public, immutable";
  private readonly PRIVATE_CACHE_CONTROL =
    "no-cache, no-store, must-revalidate";

  constructor(private readonly mediaRepository: MediasRepository) {}

  async execute({
    key,
    mimeType,
    filename,
    isPublic = false,
    width,
    height,
  }: MediaInitRequest): Promise<MediaInitResponse> {
    if (!key || !mimeType || !filename) {
      throw new FileUploadError("Key, mimeType and filename are required!");
    }

    const url = generateMediaUrl(key);

    if (!url) {
      throw new FileUploadError("Failed to generate media URL");
    }

    let media: Media;
    try {
      media = await this.mediaRepository.create({
        bucket: env.SPACES_BUCKET,
        key,
        url,
        status: MediaStatus.PENDING,
        mimeType,
        filename,
        isPublic,
        width,
        height,
      });
    } catch (error) {
      throw new FileUploadError(
        `Failed to create media record: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }

    try {
      const cacheControl = isPublic
        ? this.PUBLIC_CACHE_CONTROL
        : this.PRIVATE_CACHE_CONTROL;

      const command = new PutObjectCommand({
        Bucket: env.SPACES_BUCKET,
        Key: key,
        ContentType: mimeType,
        ACL: isPublic ? "public-read" : "private",
        CacheControl: cacheControl,
        Metadata: {
          originalFilename: filename,
          mediaId: media.id.toString(),
          uploadedAt: new Date().toISOString(),
        },
      });

      const uploadUrl = await getSignedUrl(s3, command, {
        expiresIn: this.PRESIGNED_URL_EXPIRATION,
      });

      const headers = {
        "Content-Type": mimeType,
        "x-amz-acl": isPublic ? "public-read" : "private",
        "x-amz-cache-control": cacheControl,
        "x-amz-meta-original-filename": filename,
        "x-amz-meta-media-id": media.id.toString(),
      };

      return {
        id: media.id,
        key: media.key,
        url: uploadUrl,
        headers,
      };
    } catch (error) {
      try {
        await this.mediaRepository.delete(media.id);
      } catch (rollbackError) {
        console.error("Failed to rollback media creation:", rollbackError);
      }

      throw new FileUploadError(
        `Failed to generate upload URL: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }
}
