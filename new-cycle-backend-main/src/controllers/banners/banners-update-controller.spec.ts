import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "@/app.ts";
import { prisma } from "@/config/prisma.ts";
import { MediaStatus, MediaType } from "@prisma/client";
import { hash } from "bcryptjs";

describe("Banners Update Controller (E2E)", () => {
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

  it("should be able to update a banner link", async () => {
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

    const banner = await prisma.banner.create({
      data: {
        mediaId: media.id,
        link: "https://example.com",
      },
    });

    const response = await request(app.server)
      .put(`/api/banners/${banner.id}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        link: "https://newexample.com",
      });

    expect(response.statusCode).toEqual(200);
    expect(response.body.banner).toEqual(
      expect.objectContaining({
        id: banner.id,
        link: "https://newexample.com",
      }),
    );
  });

  it("should be able to remove a banner link", async () => {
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

    const banner = await prisma.banner.create({
      data: {
        mediaId: media.id,
        link: "https://example.com",
      },
    });

    const response = await request(app.server)
      .put(`/api/banners/${banner.id}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        link: null,
      });

    expect(response.statusCode).toEqual(200);
    expect(response.body.banner).toEqual(
      expect.objectContaining({
        id: banner.id,
        link: null,
      }),
    );
  });

  it("should not be able to update a non-existent banner", async () => {
    const response = await request(app.server)
      .put("/api/banners/non-existent-banner-id")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        link: "https://example.com",
      });

    expect(response.statusCode).toEqual(400);
  });
});
