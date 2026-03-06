import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "@/app.ts";
import { prisma } from "@/config/prisma.ts";
import { MediaStatus, MediaType } from "@prisma/client";
import { hash } from "bcryptjs";

describe("Gallery Delete Controller (E2E)", () => {
  let authToken: string;

  beforeAll(async () => {
    await app.ready();

    const user = await prisma.user.create({
      data: {
        name: "John Doe",
        email: "johndoe@example.com",
        passwordHash: await hash("123456", 6),
      },
    });

    const response = await request(app.server)
      .post("/api/sessions")
      .set("Authorization", `Bearer ${process.env.SERVER_TOKEN}`)
      .send({
        email: user.email,
        password: "123456",
      });

    authToken = response.body.token;
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to delete a gallery item", async () => {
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

    const galleryItem = await prisma.galleryItem.create({
      data: {
        name: "Gallery",
        mediaId: media.id,
        link: "https://example.com",
      },
    });

    const response = await request(app.server)
      .delete(`/api/gallery/${galleryItem.id}`)
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.statusCode).toEqual(204);

    const deleted = await prisma.galleryItem.findUnique({
      where: { id: galleryItem.id },
    });

    expect(deleted).toBeNull();
  });

  it("should not be able to delete a non-existent gallery item", async () => {
    const response = await request(app.server)
      .delete("/api/gallery/non-existent-gallery-id")
      .set("Authorization", `Bearer ${authToken}`);

    expect(response.statusCode).toEqual(400);
  });
});
