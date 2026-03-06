import { MediaStatus, MediaType, type Media } from "@prisma/client";
import { describe, expect, it, beforeEach } from "vitest";
import { MediaUploadUseCase } from "./medias-upload-use-case.ts";
import { InMemoryMediasRepository } from "@/repositories/in-memory/in-memory-medias-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import { StorageError } from "../errors/storage-error.ts";
import { FileUploadError } from "../errors/file-upload-error.ts";

describe("Media Upload Use Case", () => {
  let mediaRepository: InMemoryMediasRepository;
  let sut: MediaUploadUseCase;

  const mockMedia: Media = {
    id: "media-id-1",
    bucket: "test-bucket",
    key: "uploads/example.png",
    url: "https://test-bucket.s3.amazonaws.com/uploads/example.png",
    status: MediaStatus.PENDING,
    etag: null,
    isPublic: false,
    mimeType: "image/png",
    filename: "example.png",
    size: null,
    width: null,
    height: null,
    altText: "example",
    description: "example",
    title: "example",
    type: MediaType.IMAGE,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    mediaRepository = new InMemoryMediasRepository();
    sut = new MediaUploadUseCase(mediaRepository);
  });

  it("should throw ResourceNotFoundError when media does not exist", async () => {
    await expect(sut.execute("non-existent-id")).rejects.toThrow(
      ResourceNotFoundError,
    );
  });

  it("should throw FileUploadError when media is not pending", async () => {
    const uploadedMedia = { ...mockMedia, status: MediaStatus.UPLOADED };
    await mediaRepository.create(uploadedMedia);

    await expect(sut.execute(uploadedMedia.id)).rejects.toThrow(
      FileUploadError,
    );
  });

  it("should throw StorageError when S3 HeadObject fails", async () => {
    await mediaRepository.create(mockMedia);

    await expect(sut.execute(mockMedia.id)).rejects.toThrow(StorageError);
  });
});
