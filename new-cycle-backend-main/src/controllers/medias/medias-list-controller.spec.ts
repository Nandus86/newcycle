import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { beforeAll, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import {
  MediaStatus,
  MediaType,
  type Prisma,
  type Media,
} from "@prisma/client";
import { env } from "@/config/env.ts";

describe("Media List Controller (e2e)", () => {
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

  it("should be able to list medias", async () => {
    const { token } = await authenticateUser(app);
    const mediaRespository = new PrismaMediasRepository();

    await mediaRespository.create({
      ...mockMedia,
      key: "teste-key-1",
    });

    await mediaRespository.create({
      ...mockMedia,
      key: "teste-key-2",
    });

    const response = await request(app.server)
      .get("/api/medias")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.medias).toHaveLength(2);
  });

  it("should be able to filter medias by type IMAGE", async () => {
    const { token } = await authenticateUser(app);
    const mediaRespository = new PrismaMediasRepository();

    await mediaRespository.create({
      ...mockMedia,
      key: "teste-key-image-1",
      type: MediaType.IMAGE,
    });

    await mediaRespository.create({
      ...mockMedia,
      key: "teste-key-video-1",
      type: MediaType.VIDEO,
    });

    await mediaRespository.create({
      ...mockMedia,
      key: "teste-key-image-2",
      type: MediaType.IMAGE,
    });

    const response = await request(app.server)
      .get("/api/medias")
      .query({ type: "IMAGE" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.medias.length).toBeGreaterThanOrEqual(2);
    expect(
      response.body.medias.every((media: Media) => media.type === "IMAGE"),
    ).toBe(true);
  });

  it("should be able to filter medias by type VIDEO", async () => {
    const { token } = await authenticateUser(app);
    const mediaRespository = new PrismaMediasRepository();

    await mediaRespository.create({
      ...mockMedia,
      key: "teste-key-video-2",
      type: MediaType.VIDEO,
    });

    await mediaRespository.create({
      ...mockMedia,
      key: "teste-key-image-3",
      type: MediaType.IMAGE,
    });

    await mediaRespository.create({
      ...mockMedia,
      key: "teste-key-video-3",
      type: MediaType.VIDEO,
    });

    const response = await request(app.server)
      .get("/api/medias")
      .query({ type: "VIDEO" })
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.medias.length).toBeGreaterThanOrEqual(2);
    expect(
      response.body.medias.every((media: Media) => media.type === "VIDEO"),
    ).toBe(true);
  });
});
