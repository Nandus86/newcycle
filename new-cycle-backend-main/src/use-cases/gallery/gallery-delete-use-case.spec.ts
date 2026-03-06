import { GalleryDeleteUseCase } from "./gallery-delete-use-case.ts";
import { InMemoryGalleryItemsRepository } from "@/repositories/in-memory/in-memory-gallery-items-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { describe, it, expect, beforeEach } from "vitest";

let galleryItemsRepository: InMemoryGalleryItemsRepository;
let sut: GalleryDeleteUseCase;

describe("Gallery Delete Use Case", () => {
  beforeEach(() => {
    galleryItemsRepository = new InMemoryGalleryItemsRepository();
    sut = new GalleryDeleteUseCase(galleryItemsRepository);
  });

  it("should be able to delete a gallery item", async () => {
    const galleryItem = await galleryItemsRepository.create({
      name: "Logo",
      media: { connect: { id: "media-id" } },
      link: "https://example.com",
    });

    await sut.execute({ id: galleryItem.id });

    const deleted = await galleryItemsRepository.findById(galleryItem.id);
    expect(deleted).toBeNull();
  });

  it("should not delete a non-existent gallery item", async () => {
    await expect(() =>
      sut.execute({ id: "non-existent" }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });
});
