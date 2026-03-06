import { describe, it, expect, beforeEach } from "vitest";
import { GalleryRegisterUseCase } from "./gallery-register-use-case.ts";
import { InMemoryGalleryItemsRepository } from "@/repositories/in-memory/in-memory-gallery-items-repository.ts";
import { InMemoryMediasRepository } from "@/repositories/in-memory/in-memory-medias-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { MediaStatus, MediaType } from "@prisma/client";

let galleryItemsRepository: InMemoryGalleryItemsRepository;
let mediasRepository: InMemoryMediasRepository;
let sut: GalleryRegisterUseCase;

describe("Gallery Register Use Case", () => {
  beforeEach(() => {
    galleryItemsRepository = new InMemoryGalleryItemsRepository();
    mediasRepository = new InMemoryMediasRepository();
    sut = new GalleryRegisterUseCase(galleryItemsRepository, mediasRepository);
  });

  it("should be able to register a gallery item", async () => {
    const media = await mediasRepository.create({
      bucket: "test-bucket",
      key: "test-key",
      url: "https://example.com/image.jpg",
      status: MediaStatus.UPLOADED,
      mimeType: "image/jpeg",
      filename: "image.jpg",
      type: MediaType.IMAGE,
    });

    const galleryItem = await sut.execute({
      name: "Gallery 1",
      mediaId: media.id,
      link: "https://example.com",
    });

    expect(galleryItem.id).toEqual(expect.any(String));
    expect(galleryItem.name).toBe("Gallery 1");
    expect(galleryItem.mediaId).toBe(media.id);
    expect(galleryItem.link).toBe("https://example.com");
  });

  it("should be able to register a gallery item without link", async () => {
    const media = await mediasRepository.create({
      bucket: "test-bucket",
      key: "test-key",
      url: "https://example.com/image.jpg",
      status: MediaStatus.UPLOADED,
      mimeType: "image/jpeg",
      filename: "image.jpg",
      type: MediaType.IMAGE,
    });

    const galleryItem = await sut.execute({
      name: "Gallery 2",
      mediaId: media.id,
    });

    expect(galleryItem.id).toEqual(expect.any(String));
    expect(galleryItem.name).toBe("Gallery 2");
    expect(galleryItem.mediaId).toBe(media.id);
    expect(galleryItem.link).toBeNull();
  });

  it("should not be able to register a gallery item with non-existent media", async () => {
    await expect(() =>
      sut.execute({
        name: "Broken",
        mediaId: "non-existent-media-id",
        link: "https://example.com",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });
});
