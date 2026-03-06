import { app } from "@/app.ts";
import { beforeAll, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { PrismaBannersRepository } from "@/repositories/prisma/prisma-banners-repository.ts";
import { env } from "@/config/env.ts";
import { prisma } from "@/config/prisma.ts";
import { MediaStatus, MediaType } from "@prisma/client";

describe("Banners Retrieve One Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to retrieve a banner", async () => {
    const token = env.SERVER_TOKEN;
    const bannersRepository = new PrismaBannersRepository();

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

    const banner = await bannersRepository.create({
      media: { connect: { id: media.id } },
      link: "https://example.com/banner",
    });

    const response = await request(app.server)
      .get(`/api/banners/${banner.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.banner.id).toEqual(banner.id);
    expect(response.body.banner.mediaId).toEqual(media.id);
    expect(response.body.banner.link).toEqual("https://example.com/banner");
    expect(response.body.banner.media).toBeDefined();
    expect(response.body.banner.media.id).toEqual(media.id);
  });

  it("should return 404 when banner does not exist", async () => {
    const token = env.SERVER_TOKEN;
    const nonExistentId = "550e8400-e29b-41d4-a716-446655440000";

    const response = await request(app.server)
      .get(`/api/banners/${nonExistentId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toBeDefined();
  });

  it("should return 400 when id is not a valid UUID", async () => {
    const token = env.SERVER_TOKEN;
    const invalidId = "invalid-uuid";

    const response = await request(app.server)
      .get(`/api/banners/${invalidId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toBeDefined();
  });
});
