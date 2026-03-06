import { app } from "@/app.ts";
import { env } from "@/config/env.ts";
import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { MediaStatus, MediaType, type Prisma } from "@prisma/client";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Media Update Controller (e2e)", () => {
  const mockMedia: Prisma.MediaCreateInput = {
    key: "teste-key",
    url: "teste-url",
    filename: "teste-filename.png",
    bucket: env.SPACES_BUCKET,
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
  };

  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to update a media", async () => {
    const { token } = await authenticateUser(app);
    const mediaRepository = new PrismaMediasRepository();

    const media = await mediaRepository.create({
      ...mockMedia,
      key: "test-key-1",
    });

    const response = await request(app.server)
      .put(`/api/medias/${media.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "test-media",
        description: "test-description",
        altText: "test-alt",
        width: 1920,
        height: 1080,
      });

    expect(response.status).toBe(200);
    expect(response.body.media.id).toBe(media.id);
    expect(response.body.media.title).toBe("test-media");
    expect(response.body.media.description).toBe("test-description");
    expect(response.body.media.altText).toBe("test-alt");
    expect(response.body.media.width).toBe(1920);
    expect(response.body.media.height).toBe(1080);
    expect(response.body.media.createdAt).toBeDefined();
    expect(response.body.media.updatedAt).toBeDefined();
  });
});
