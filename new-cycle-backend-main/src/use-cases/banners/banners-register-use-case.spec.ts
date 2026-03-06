import { describe, it, expect, beforeEach } from "vitest";
import { BannerRegisterUseCase } from "./banners-register-use-case.ts";
import { InMemoryBannersRepository } from "@/repositories/in-memory/in-memory-banners-repository.ts";
import { InMemoryMediasRepository } from "@/repositories/in-memory/in-memory-medias-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { MediaStatus, MediaType } from "@prisma/client";

let bannersRepository: InMemoryBannersRepository;
let mediasRepository: InMemoryMediasRepository;
let sut: BannerRegisterUseCase;

describe("Banner Register Use Case", () => {
  beforeEach(() => {
    bannersRepository = new InMemoryBannersRepository();
    mediasRepository = new InMemoryMediasRepository();
    sut = new BannerRegisterUseCase(bannersRepository, mediasRepository);
  });

  it("should be able to register a banner", async () => {
    const media = await mediasRepository.create({
      bucket: "test-bucket",
      key: "test-key",
      url: "https://example.com/image.jpg",
      status: MediaStatus.UPLOADED,
      mimeType: "image/jpeg",
      filename: "image.jpg",
      type: MediaType.IMAGE,
    });

    const banner = await sut.execute({
      mediaId: media.id,
      link: "https://example.com",
    });

    expect(banner.id).toEqual(expect.any(String));
    expect(banner.mediaId).toBe(media.id);
    expect(banner.link).toBe("https://example.com");
  });

  it("should be able to register a banner without link", async () => {
    const media = await mediasRepository.create({
      bucket: "test-bucket",
      key: "test-key",
      url: "https://example.com/image.jpg",
      status: MediaStatus.UPLOADED,
      mimeType: "image/jpeg",
      filename: "image.jpg",
      type: MediaType.IMAGE,
    });

    const banner = await sut.execute({
      mediaId: media.id,
    });

    expect(banner.id).toEqual(expect.any(String));
    expect(banner.mediaId).toBe(media.id);
    expect(banner.link).toBeNull();
  });

  it("should not be able to register a banner with non-existent media", async () => {
    await expect(() =>
      sut.execute({
        mediaId: "non-existent-media-id",
        link: "https://example.com",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });
});
