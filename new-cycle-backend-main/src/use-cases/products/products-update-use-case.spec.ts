import { beforeEach, describe, expect, it } from "vitest";
import { Status } from "@prisma/client";

import { InMemoryProductsRepository } from "@/repositories/in-memory/in-memory-products-repository.ts";
import { InMemoryProductCategoriesRepository } from "@/repositories/in-memory/in-memory-product-categories-repository.ts";
import { InMemoryMediasRepository } from "@/repositories/in-memory/in-memory-medias-repository.ts";

import { ProductUpdateUseCase } from "./products-update-use-case.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { SlugConflictError } from "@/use-cases/errors/slug-conflict-error.ts";

let productsRepository: InMemoryProductsRepository;
let categoriesRepository: InMemoryProductCategoriesRepository;
let mediaRepository: InMemoryMediasRepository;
let sut: ProductUpdateUseCase;

// helpers to keep tests dry
async function makeImage(mediaRepo: InMemoryMediasRepository, n = 1) {
  return mediaRepo.create({
    bucket: "test-bucket",
    key: `images/${n}.jpg`,
    filename: `${n}.jpg`,
    mimeType: "image/jpeg",
    url: `https://img/${n}.jpg`,
    type: "IMAGE",
  });
}

async function makeVideo(mediaRepo: InMemoryMediasRepository, n = 1) {
  return mediaRepo.create({
    bucket: "test-bucket",
    key: `videos/${n}.mp4`,
    filename: `${n}.mp4`,
    mimeType: "video/mp4",
    url: `https://vid/${n}.mp4`,
    type: "VIDEO",
  });
}

describe("Update Product Use Case", () => {
  beforeEach(() => {
    productsRepository = new InMemoryProductsRepository();
    categoriesRepository = new InMemoryProductCategoriesRepository();
    mediaRepository = new InMemoryMediasRepository();
    sut = new ProductUpdateUseCase(
      productsRepository,
      categoriesRepository,
      mediaRepository,
    );
  });

  it("should update basic fields (name, slug, descriptions)", async () => {
    const product = await productsRepository.create({
      name: "Old Name",
      slug: "old-slug",
      description: "Old desc",
      shortDescription: "Old short",
    });

    const updated = await sut.execute(product.id, {
      name: "New Name",
      slug: "new-slug",
      description: "New desc",
      shortDescription: "New short",
    });

    expect(updated.id).toBe(product.id);
    expect(updated.name).toBe("New Name");
    expect(updated.slug).toBe("new-slug");
    expect(updated.description).toBe("New desc");
    expect(updated.shortDescription).toBe("New short");
  });

  it("should update status and isFeatured", async () => {
    const product = await productsRepository.create({
      name: "P",
      slug: "p",
      description: "D",
      shortDescription: "S",
      status: Status.DRAFT,
      isFeatured: false,
    });

    const updated = await sut.execute(product.id, {
      status: Status.PUBLISHED,
      isFeatured: true,
    });

    expect(updated.status).toBe(Status.PUBLISHED);
    expect(updated.isFeatured).toBe(true);
  });

  it("should enforce slug uniqueness (throw SlugConflictError)", async () => {
    await productsRepository.create({
      name: "A",
      slug: "existing-slug",
      description: "D",
      shortDescription: "S",
    });
    const p2 = await productsRepository.create({
      name: "B",
      slug: "b",
      description: "D",
      shortDescription: "S",
    });

    await expect(
      sut.execute(p2.id, { slug: "existing-slug" }),
    ).rejects.toBeInstanceOf(SlugConflictError);
  });

  it("should set/replace category when categoryId exists", async () => {
    const cat = await categoriesRepository.create({
      name: "Cat 1",
      slug: "cat-1",
    });
    const product = await productsRepository.create({
      name: "P",
      slug: "p",
      description: "D",
      shortDescription: "S",
    });

    const updated = await sut.execute(product.id, { categoryId: cat.id });
    expect(updated.categoryId).toBe(cat.id);
  });

  it("should throw when setting a non-existing categoryId", async () => {
    const product = await productsRepository.create({
      name: "P",
      slug: "p",
      description: "D",
      shortDescription: "S",
    });

    await expect(
      sut.execute(product.id, { categoryId: "invalid-cat" }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should set featuredImage, video and gallery when all media exist", async () => {
    const image1 = await makeImage(mediaRepository, 1);
    const image2 = await makeImage(mediaRepository, 2);
    const video = await makeVideo(mediaRepository, 1);

    const product = await productsRepository.create({
      name: "P",
      slug: "p",
      description: "D",
      shortDescription: "S",
    });

    const updated = await sut.execute(product.id, {
      featuredImageId: image1.id,
      videoId: video.id,
      galleryIds: [image1.id, image2.id],
    });

    expect(updated.featuredImageId).toBe(image1.id);
    expect(updated.videoId).toBe(video.id);
    expect(updated.id).toBe(product.id);
  });

  it("should throw when setting non-existing featuredImageId", async () => {
    const product = await productsRepository.create({
      name: "P",
      slug: "p",
      description: "D",
      shortDescription: "S",
    });

    await expect(
      sut.execute(product.id, { featuredImageId: "no-image" }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should throw when setting non-existing videoId", async () => {
    const product = await productsRepository.create({
      name: "P",
      slug: "p",
      description: "D",
      shortDescription: "S",
    });

    await expect(
      sut.execute(product.id, { videoId: "no-video" }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should throw when galleryIds contains a non-existing media", async () => {
    const okImage = await makeImage(mediaRepository, 10);
    const product = await productsRepository.create({
      name: "P",
      slug: "p",
      description: "D",
      shortDescription: "S",
    });

    await expect(
      sut.execute(product.id, { galleryIds: [okImage.id, "missing-id"] }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should allow clearing media fields by passing null or empty arrays", async () => {
    const image = await makeImage(mediaRepository, 5);
    const video = await makeVideo(mediaRepository, 3);

    const product = await productsRepository.create({
      name: "P",
      slug: "p",
      description: "D",
      shortDescription: "S",
      featuredImage: { connect: { id: image.id } },
      video: { connect: { id: video.id } },
      gallery: { connect: [{ id: image.id }] },
    });

    const updated = await sut.execute(product.id, {
      featuredImageId: null,
      videoId: null,
      galleryIds: [],
    });

    expect(updated.featuredImageId).toBeNull();
    expect(updated.videoId).toBeNull();
    expect(updated.id).toBe(product.id);
  });

  it("should replace specifications when a non-empty list is provided", async () => {
    const product = await productsRepository.create({
      name: "P",
      slug: "p",
      description: "D",
      shortDescription: "S",
      specifications: { create: [{ key: "k1", value: "v1" }] },
    });

    const updated = await sut.execute(product.id, {
      specifications: [
        { key: "width", value: "100cm" },
        { key: "height", value: "50cm" },
      ],
    });

    expect(updated.id).toBe(product.id);
  });

  it("should clear specifications when an empty list is provided", async () => {
    const product = await productsRepository.create({
      name: "P",
      slug: "p",
      description: "D",
      shortDescription: "S",
      specifications: { create: [{ key: "k1", value: "v1" }] },
    });

    const updated = await sut.execute(product.id, { specifications: [] });
    expect(updated.id).toBe(product.id);
  });

  it("should throw ResourceNotFoundError when product does not exist", async () => {
    await expect(
      sut.execute("non-existing-id", { name: "X" }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });
});
