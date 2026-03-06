import { app } from "@/app.ts";
import { beforeAll, afterAll, describe, it, expect } from "vitest";
import request from "supertest";
import { PrismaPartnerLogosRepository } from "@/repositories/prisma/prisma-partner-logos-repository.ts";
import { env } from "@/config/env.ts";
import { prisma } from "@/config/prisma.ts";
import { MediaStatus, MediaType } from "@prisma/client";

describe("Partner Logos Retrieve One Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to retrieve a partner logo", async () => {
    const token = env.SERVER_TOKEN;
    const partnerLogosRepository = new PrismaPartnerLogosRepository();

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

    const partnerLogo = await partnerLogosRepository.create({
      name: "Logo",
      media: { connect: { id: media.id } },
      link: "https://example.com/logo",
    });

    const response = await request(app.server)
      .get(`/api/partner-logos/${partnerLogo.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.partnerLogo.id).toEqual(partnerLogo.id);
    expect(response.body.partnerLogo.name).toEqual("Logo");
    expect(response.body.partnerLogo.mediaId).toEqual(media.id);
    expect(response.body.partnerLogo.link).toEqual("https://example.com/logo");
    expect(response.body.partnerLogo.media).toBeDefined();
    expect(response.body.partnerLogo.media.id).toEqual(media.id);
  });

  it("should return 404 when partner logo does not exist", async () => {
    const token = env.SERVER_TOKEN;
    const nonExistentId = "550e8400-e29b-41d4-a716-446655440000";

    const response = await request(app.server)
      .get(`/api/partner-logos/${nonExistentId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toBeDefined();
  });

  it("should return 400 when id is not a valid UUID", async () => {
    const token = env.SERVER_TOKEN;
    const invalidId = "invalid-uuid";

    const response = await request(app.server)
      .get(`/api/partner-logos/${invalidId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toBeDefined();
  });
});
