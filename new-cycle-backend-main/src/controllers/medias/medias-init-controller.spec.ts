import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { env } from "@/config/env.ts";

describe("Media Init Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to init a media upload", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post(`/api/medias/init`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        filename: "teste-filename.png",
        mimeType: "image/png",
        isPublic: true,
      });

    expect(response.status).toBe(201);
  });

  it("should save width and height when provided", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post(`/api/medias/init`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        filename: "image-with-dimensions.jpg",
        mimeType: "image/jpeg",
        isPublic: true,
        width: 1920,
        height: 1080,
      });

    expect(response.status).toBe(201);
    expect(response.body.id).toBeDefined();

    // Verify dimensions were saved
    const mediaId = response.body.id;
    const mediaResponse = await request(app.server)
      .get(`/api/medias/${mediaId}`)
      .set("Authorization", `Bearer ${env.SERVER_TOKEN}`);

    expect(mediaResponse.status).toBe(200);
    expect(mediaResponse.body.media.width).toBe(1920);
    expect(mediaResponse.body.media.height).toBe(1080);
  });
});
