import { describe, it, expect, beforeEach } from "vitest";
import { InMemoryMediasRepository } from "@/repositories/in-memory/in-memory-medias-repository.ts";
import { MediaListUseCase } from "./medias-list-use-case.ts";
import { MediaStatus, MediaType, type Prisma } from "@prisma/client";

describe("Media List Use Case", () => {
  let mediaRepository: InMemoryMediasRepository;
  let sut: MediaListUseCase;

  const mockMedia: Prisma.MediaCreateInput = {
    id: "teste-id",
    key: "teste-key",
    url: "teste-url",
    filename: "teste-filename",
    bucket: "teste-bucket",
    isPublic: true,
    mimeType: "image/png",
    size: "2048",
    status: MediaStatus.UPLOADED,
    type: MediaType.IMAGE,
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
    mediaRepository = new InMemoryMediasRepository();
    sut = new MediaListUseCase(mediaRepository);
  });

  it("should be able to list medias", async () => {
    await mediaRepository.create({
      ...mockMedia,
      id: "media-1",
      key: "media-1",
      filename: "media-1.png",
      url: "teste-bucket.nyc3.digitalocean.com/media-1.png",
    });

    await mediaRepository.create({
      ...mockMedia,
      id: "media-2",
      key: "media-2",
      filename: "media-2.png",
      url: "teste-bucket.nyc3.digitalocean.com/media-2.png",
    });

    const result = await sut.execute();

    expect(result.medias).toHaveLength(2);
    expect(result.medias).toEqual([
      expect.objectContaining({ id: "media-1" }),
      expect.objectContaining({ id: "media-2" }),
    ]);
    expect(result.total).toBe(2);
  });

  it("should be able to list medias with pagination", async () => {
    await mediaRepository.create({
      ...mockMedia,
      id: "media-1",
      key: "media-1",
      filename: "media-1.png",
      url: "teste-bucket.nyc3.digitalocean.com/media-1.png",
    });

    await mediaRepository.create({
      ...mockMedia,
      id: "media-2",
      key: "media-2",
      filename: "media-2.png",
      url: "teste-bucket.nyc3.digitalocean.com/media-2.png",
    });

    await mediaRepository.create({
      ...mockMedia,
      id: "media-3",
      key: "media-3",
      filename: "media-3.png",
      url: "teste-bucket.nyc3.digitalocean.com/media-3.png",
    });

    const result = await sut.execute(undefined, undefined, 1, 1);

    expect(result.medias).toHaveLength(1);
    expect(result.medias).toEqual([expect.objectContaining({ id: "media-2" })]);
    expect(result.total).toBe(3);
  });

  it("should be able to list medias with order by", async () => {
    await mediaRepository.create({
      ...mockMedia,
      id: "media-1",
      key: "media-1",
      filename: "media-1.png",
      url: "teste-bucket.nyc3.digitalocean.com/media-1.png",
    });

    await mediaRepository.create({
      ...mockMedia,
      id: "media-2",
      key: "media-2",
      filename: "media-2.png",
      url: "teste-bucket.nyc3.digitalocean.com/media-2.png",
    });

    const result = await sut.execute(undefined, {
      filename: "asc",
    });

    expect(result.medias[0].filename).toEqual("media-1.png");
    expect(result.medias[1].filename).toEqual("media-2.png");
    expect(result.total).toBe(2);
  });

  it("should be able to list product categories with search", async () => {
    await mediaRepository.create({
      ...mockMedia,
      id: "media-1",
      key: "media-1",
      filename: "media-1.png",
      url: "teste-bucket.nyc3.digitalocean.com/media-1.png",
    });

    await mediaRepository.create({
      ...mockMedia,
      id: "media-2",
      key: "media-2",
      filename: "media-2.png",
      url: "teste-bucket.nyc3.digitalocean.com/media-2.png",
    });

    const result = await sut.execute(
      {
        key: {
          contains: "media-1",
        },
      },
      undefined,
      undefined,
      undefined,
    );

    expect(result.medias).toHaveLength(1);
    expect(result.medias).toEqual([
      expect.objectContaining({ key: "media-1" }),
    ]);
    expect(result.total).toBe(1);
  });

  it("should be able to filter medias by type", async () => {
    await mediaRepository.create({
      ...mockMedia,
      id: "media-image-1",
      key: "media-image-1",
      filename: "media-image-1.png",
      url: "teste-bucket.nyc3.digitalocean.com/media-image-1.png",
      type: MediaType.IMAGE,
    });

    await mediaRepository.create({
      ...mockMedia,
      id: "media-video-1",
      key: "media-video-1",
      filename: "media-video-1.mp4",
      url: "teste-bucket.nyc3.digitalocean.com/media-video-1.mp4",
      type: MediaType.VIDEO,
    });

    await mediaRepository.create({
      ...mockMedia,
      id: "media-image-2",
      key: "media-image-2",
      filename: "media-image-2.png",
      url: "teste-bucket.nyc3.digitalocean.com/media-image-2.png",
      type: MediaType.IMAGE,
    });

    const result = await sut.execute(
      {
        type: MediaType.IMAGE,
      },
      undefined,
      undefined,
      undefined,
    );

    expect(result.medias).toHaveLength(2);
    expect(result.medias).toEqual([
      expect.objectContaining({ id: "media-image-1", type: MediaType.IMAGE }),
      expect.objectContaining({ id: "media-image-2", type: MediaType.IMAGE }),
    ]);
    expect(result.total).toBe(2);
  });
});
