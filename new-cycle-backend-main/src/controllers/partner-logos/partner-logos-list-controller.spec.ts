import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "@/app.ts";
import { prisma } from "@/config/prisma.ts";
import { MediaStatus, MediaType } from "@prisma/client";

describe("Partner Logos List Controller (E2E)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to list partner logos", async () => {
    const media1 = await prisma.media.create({
      data: {
        bucket: "test-bucket-1",
        key: "test-key-1",
        url: "https://example.com/image1.jpg",
        status: MediaStatus.UPLOADED,
        mimeType: "image/jpeg",
        filename: "image1.jpg",
        type: MediaType.IMAGE,
      },
    });

    const media2 = await prisma.media.create({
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

    await prisma.partnerLogo.create({
      data: {
        name: "Logo 1",
        mediaId: media1.id,
        link: "https://example.com/1",
      },
    });

    await prisma.partnerLogo.create({
      data: {
        name: "Logo 2",
        mediaId: media2.id,
        link: "https://example.com/2",
      },
    });

    const response = await request(app.server)
      .get("/api/partner-logos")
      .set("Authorization", `Bearer ${process.env.SERVER_TOKEN}`);

    expect(response.statusCode).toEqual(200);
    expect(response.body.partnerLogos).toHaveLength(2);
    expect(response.body.pagination.total).toBeGreaterThanOrEqual(2);
  });

  it("should be able to list partner logos with pagination", async () => {
    const response = await request(app.server)
      .get("/api/partner-logos")
      .query({ take: 1, skip: 0 })
      .set("Authorization", `Bearer ${process.env.SERVER_TOKEN}`);

    expect(response.statusCode).toEqual(200);
    expect(response.body.partnerLogos).toHaveLength(1);
    expect(response.body.pagination.page).toBe(1);
    expect(response.body.pagination.pageSize).toBe(1);
  });
});
