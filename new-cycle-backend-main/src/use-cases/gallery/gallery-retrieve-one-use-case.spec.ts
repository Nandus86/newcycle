import { InMemoryGalleryItemsRepository } from "@/repositories/in-memory/in-memory-gallery-items-repository.ts";
import { GalleryRetrieveOneUseCase } from "./gallery-retrieve-one-use-case.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { describe, it, expect, beforeEach } from "vitest";

let galleryItemsRepository: InMemoryGalleryItemsRepository;
let sut: GalleryRetrieveOneUseCase;

describe("Gallery Retrieve One Use Case", () => {
  beforeEach(() => {
    galleryItemsRepository = new InMemoryGalleryItemsRepository();
    sut = new GalleryRetrieveOneUseCase(galleryItemsRepository);
  });

  it("should return the gallery item when it exists", async () => {
    const item = await galleryItemsRepository.create({
      name: "Logo",
      media: { connect: { id: "media-id" } },
      link: "https://example.com/logo",
    });

    const found = await sut.execute(item.id);

    expect(found).toEqual(item);
  });

  it("should throw when gallery item does not exist", async () => {
    await expect(() => sut.execute("non-existent")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});
