import { describe, it, expect, beforeEach } from "vitest";
import { GalleryUpdateUseCase } from "./gallery-update-use-case.ts";
import { InMemoryGalleryItemsRepository } from "@/repositories/in-memory/in-memory-gallery-items-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

let galleryItemsRepository: InMemoryGalleryItemsRepository;
let sut: GalleryUpdateUseCase;

describe("Gallery Update Use Case", () => {
  beforeEach(() => {
    galleryItemsRepository = new InMemoryGalleryItemsRepository();
    sut = new GalleryUpdateUseCase(galleryItemsRepository);
  });

  it("should be able to update a gallery item", async () => {
    const galleryItem = await galleryItemsRepository.create({
      name: "Old",
      media: { connect: { id: "media-id" } },
      link: "https://example.com",
    });

    const updated = await sut.execute({
      id: galleryItem.id,
      name: "New name",
      link: "https://newexample.com",
    });

    expect(updated.name).toBe("New name");
    expect(updated.link).toBe("https://newexample.com");
  });

  it("should be able to clear link", async () => {
    const galleryItem = await galleryItemsRepository.create({
      name: "Logo",
      media: { connect: { id: "media-id" } },
      link: "https://example.com",
    });

    const updated = await sut.execute({
      id: galleryItem.id,
      link: null,
    });

    expect(updated.link).toBeNull();
  });

  it("should not update non-existent item", async () => {
    await expect(() =>
      sut.execute({
        id: "non-existent",
        name: "X",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });
});
