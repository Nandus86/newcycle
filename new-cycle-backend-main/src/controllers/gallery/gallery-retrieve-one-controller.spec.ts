import { app } from "@/app.ts";
import { beforeAll, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { PrismaGalleryItemsRepository } from "@/repositories/prisma/prisma-gallery-items-repository.ts";
import { env } from "@/config/env.ts";
import { prisma } from "@/config/prisma.ts";
import { MediaStatus, MediaType } from "@prisma/client";

describe("Gallery Retrieve One Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to retrieve a gallery item", async () => {
    const token = env.SERVER_TOKEN;
    const galleryRepository = new PrismaGalleryItemsRepository();

    const media = await prisma.media.create({
      data: {
        bucket: "test-bucket",
        key: "test-key",
        url: "https://example.com/image.jpg",
        status: MediaStatus.UPLOADED,
        mimeType: "image/jpeg",
        filename: "image.jpg",
        type: MediaType.IMAGE,
      },
    });

    const galleryItem = await galleryRepository.create({
      name: "Gallery",
      media: { connect: { id: media.id } },
      link: "https://example.com/gallery",
    });

    const response = await request(app.server)
      .get(`/api/gallery/${galleryItem.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.galleryItem.id).toEqual(galleryItem.id);
    expect(response.body.galleryItem.name).toEqual("Gallery");
    expect(response.body.galleryItem.mediaId).toEqual(media.id);
    expect(response.body.galleryItem.link).toEqual(
      "https://example.com/gallery",
    );
    expect(response.body.galleryItem.media).toBeDefined();
    expect(response.body.galleryItem.media.id).toEqual(media.id);
  });

  it("should return 404 when gallery item does not exist", async () => {
    const token = env.SERVER_TOKEN;
    const nonExistentId = "550e8400-e29b-41d4-a716-446655440000";

    const response = await request(app.server)
      .get(`/api/gallery/${nonExistentId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toBeDefined();
  });

  it("should return 400 when id is not a valid UUID", async () => {
    const token = env.SERVER_TOKEN;
    const invalidId = "invalid-uuid";

    const response = await request(app.server)
      .get(`/api/gallery/${invalidId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toBeDefined();
  });
});
