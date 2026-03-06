import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "@/app.ts";
import { prisma } from "@/config/prisma.ts";
import { MediaStatus, MediaType } from "@prisma/client";
import { hash } from "bcryptjs";

describe("Partner Logos Update Controller (E2E)", () => {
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

  it("should be able to update a partner logo link", async () => {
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

    const partnerLogo = await prisma.partnerLogo.create({
      data: {
        name: "Logo",
        mediaId: media.id,
        link: "https://example.com",
      },
    });

    const response = await request(app.server)
      .put(`/api/partner-logos/${partnerLogo.id}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        name: "Updated Logo",
        link: "https://newexample.com",
      });

    expect(response.statusCode).toEqual(200);
    expect(response.body.partnerLogo).toEqual(
      expect.objectContaining({
        id: partnerLogo.id,
        link: "https://newexample.com",
      }),
    );
  });

  it("should be able to remove a partner logo link", async () => {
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

    const partnerLogo = await prisma.partnerLogo.create({
      data: {
        name: "Logo 2",
        mediaId: media.id,
        link: "https://example.com",
      },
    });

    const response = await request(app.server)
      .put(`/api/partner-logos/${partnerLogo.id}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        name: "Logo 2 updated",
        link: null,
      });

    expect(response.statusCode).toEqual(200);
    expect(response.body.partnerLogo).toEqual(
      expect.objectContaining({
        id: partnerLogo.id,
        link: null,
      }),
    );
  });

  it("should not be able to update a non-existent partner logo", async () => {
    const response = await request(app.server)
      .put("/api/partner-logos/non-existent-partner-logo-id")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        link: "https://example.com",
      });

    expect(response.statusCode).toEqual(400);
  });
});
