import { app } from "@/app.ts";
import { env } from "@/config/env.ts";
import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { MediaStatus, MediaType, type Prisma } from "@prisma/client";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Media Retrieve One Controller (e2e)", () => {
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

  it("should be able to retrieve a media", async () => {
    const token = env.SERVER_TOKEN;
    const mediaRepository = new PrismaMediasRepository();

    const media = await mediaRepository.create(mockMedia);

    const response = await request(app.server)
      .get(`/api/medias/${media.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.media.id).toEqual(media.id);
    expect(response.body.media.filename).toEqual(media.filename);
    expect(response.body.media.key).toEqual(media.key);
  });
});
