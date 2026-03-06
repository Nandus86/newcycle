import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "@/app.ts";
import { prisma } from "@/config/prisma.ts";
import { MediaStatus, MediaType } from "@prisma/client";
import { hash } from "bcryptjs";

describe("Gallery Update Controller (E2E)", () => {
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

  it("should be able to update a gallery item", async () => {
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
      .put(`/api/gallery/${galleryItem.id}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        name: "Updated Gallery",
        link: "https://newexample.com",
      });

    expect(response.statusCode).toEqual(200);
    expect(response.body.galleryItem).toEqual(
      expect.objectContaining({
        id: galleryItem.id,
        name: "Updated Gallery",
        link: "https://newexample.com",
      }),
    );
  });

  it("should be able to remove a gallery link", async () => {
    const media = await prisma.media.create({
      data: {
        bucket: "test-bucket-2",
        key: "test-key-2",
        url: "https://example.com/image2.jpg",
        status: MediaStatus.UPLOADED,
        mimeType: "image/jpeg",
        filename: "image2.jpg",
        type: MediaType.IMAGE,
      },
    });

    const galleryItem = await prisma.galleryItem.create({
      data: {
        name: "Gallery 2",
        mediaId: media.id,
        link: "https://example.com",
      },
    });

    const response = await request(app.server)
      .put(`/api/gallery/${galleryItem.id}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        name: "Gallery 2 updated",
        link: null,
      });

    expect(response.statusCode).toEqual(200);
    expect(response.body.galleryItem).toEqual(
      expect.objectContaining({
        id: galleryItem.id,
        name: "Gallery 2 updated",
        link: null,
      }),
    );
  });

  it("should not be able to update a non-existent gallery item", async () => {
    const response = await request(app.server)
      .put("/api/gallery/non-existent-gallery-id")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        name: "Fail",
        link: "https://example.com",
      });

    expect(response.statusCode).toEqual(400);
  });
});
