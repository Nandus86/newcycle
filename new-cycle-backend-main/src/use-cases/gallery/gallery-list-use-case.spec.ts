import { describe, it, expect, beforeEach } from "vitest";
import { GalleryListUseCase } from "./gallery-list-use-case.ts";
import { InMemoryGalleryItemsRepository } from "@/repositories/in-memory/in-memory-gallery-items-repository.ts";

let galleryItemsRepository: InMemoryGalleryItemsRepository;
let sut: GalleryListUseCase;

describe("Gallery List Use Case", () => {
  beforeEach(() => {
    galleryItemsRepository = new InMemoryGalleryItemsRepository();
    sut = new GalleryListUseCase(galleryItemsRepository);
  });

  it("should be able to list gallery items", async () => {
    await galleryItemsRepository.create({
      name: "Logo 1",
      media: { connect: { id: "media-id-1" } },
      link: "https://example.com/1",
    });

    await galleryItemsRepository.create({
      name: "Logo 2",
      media: { connect: { id: "media-id-2" } },
      link: "https://example.com/2",
    });

    const { galleryItems, total } = await sut.execute();

    expect(galleryItems).toHaveLength(2);
    expect(total).toBe(2);
  });

  it("should support pagination", async () => {
    for (let i = 1; i <= 15; i++) {
      await galleryItemsRepository.create({
        name: `Logo ${i}`,
        media: { connect: { id: `media-id-${i}` } },
        link: `https://example.com/${i}`,
      });
    }

    const { galleryItems, total } = await sut.execute(
      undefined,
      undefined,
      10,
      0,
    );

    expect(galleryItems).toHaveLength(10);
    expect(total).toBe(15);
  });

  it("should order by createdAt desc", async () => {
    const item1 = await galleryItemsRepository.create({
      name: "Logo 1",
      media: { connect: { id: "media-id-1" } },
      link: "https://example.com/1",
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const item2 = await galleryItemsRepository.create({
      name: "Logo 2",
      media: { connect: { id: "media-id-2" } },
      link: "https://example.com/2",
    });

    const { galleryItems } = await sut.execute(
      undefined,
      { createdAt: "desc" },
      10,
      0,
    );

    expect(galleryItems[0].id).toBe(item2.id);
    expect(galleryItems[1].id).toBe(item1.id);
  });
});
