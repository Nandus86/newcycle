import { InMemoryMediasRepository } from "@/repositories/in-memory/in-memory-medias-repository.ts";
import { beforeEach, describe, expect, it } from "vitest";
import { MediaUpdateUseCase } from "./medias-update-use-case.ts";
import { MediaStatus, MediaType, type Media } from "@prisma/client";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

describe("Media Update Use Case", () => {
  let mediaRespository: InMemoryMediasRepository;
  let sut: MediaUpdateUseCase;

  const mockMedia: Media = {
    id: "media-id-123",
    key: "mock-media-key",
    bucket: "teste-bucket",
    filename: "teste-media.png",
    isPublic: true,
    mimeType: "image/png",
    size: "2048",
    status: MediaStatus.UPLOADED,
    type: MediaType.IMAGE,
    url: "https://teste-buclet.nyc3.digitalocean.com/mock-media-key.png",
    title: null,
    height: null,
    width: null,
    altText: null,
    description: null,
    etag: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    mediaRespository = new InMemoryMediasRepository();
    sut = new MediaUpdateUseCase(mediaRespository);
  });

  it("Should be able to update a media", async () => {
    const media = await mediaRespository.create(mockMedia);

    const updatedMedia = await sut.execute(media.id, {
      title: "new-title",
      description: "new-description",
      altText: "new-alttext",
      width: 1920,
      height: 1080,
    });

    expect(updatedMedia).toEqual(
      expect.objectContaining({
        title: "new-title",
        description: "new-description",
        altText: "new-alttext",
        width: 1920,
        height: 1080,
      }),
    );
  });

  it("Should not be able to update a media with wrong id", async () => {
    await expect(sut.execute("wrong-id", {})).rejects.toThrow(
      ResourceNotFoundError,
    );
  });
});
