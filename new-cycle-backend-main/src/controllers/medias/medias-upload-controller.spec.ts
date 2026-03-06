import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { afterAll, beforeAll, describe, expect, it, afterEach } from "vitest";
import request from "supertest";
import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { MediaStatus, MediaType, type Prisma } from "@prisma/client";
import { env } from "@/config/env.ts";
import { s3 } from "@/config/spaces.ts";
import {
  DeleteObjectCommand,
  PutObjectCommand,
  HeadObjectCommand,
} from "@aws-sdk/client-s3";

describe("Media Upload Controller (e2e)", () => {
  let mediaRepository: PrismaMediasRepository;
  let createdMediaIds: string[] = [];
  let uploadedKeys: string[] = [];

  const mockMedia: Prisma.MediaCreateInput = {
    key: `test-uploads/teste-key-${Date.now()}`,
    url: "teste-url",
    filename: "teste-filename.png",
    bucket: env.SPACES_BUCKET,
    isPublic: true,
    mimeType: "image/png",
    size: "2048",
    status: MediaStatus.PENDING,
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
    mediaRepository = new PrismaMediasRepository();
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(async () => {
    for (const key of uploadedKeys) {
      try {
        const deleteCommand = new DeleteObjectCommand({
          Bucket: env.SPACES_BUCKET,
          Key: key,
        });
        await s3.send(deleteCommand);
      } catch (error) {
        console.warn(`Failed to cleanup S3 object ${key}:`, error);
      }
    }

    for (const mediaId of createdMediaIds) {
      try {
        await mediaRepository.delete(mediaId);
      } catch (error) {
        console.warn(`Failed to cleanup media ${mediaId}:`, error);
      }
    }

    uploadedKeys = [];
    createdMediaIds = [];
  });

  it("should be able to upload a media", async () => {
    const { token } = await authenticateUser(app);

    const uniqueKey = `test-uploads/teste-key-${Date.now()}-${Math.random()}`;
    const mediaData = {
      ...mockMedia,
      key: uniqueKey,
    };

    const media = await mediaRepository.create(mediaData);
    createdMediaIds.push(media.id);

    const putCommand = new PutObjectCommand({
      Key: uniqueKey,
      Bucket: env.SPACES_BUCKET,
      Body: Buffer.from("test-file-content", "utf-8"),
      ContentType: "image/png",
      ACL: "public-read",
    });

    await s3.send(putCommand);
    uploadedKeys.push(uniqueKey);

    await waitForS3Object(env.SPACES_BUCKET, uniqueKey);

    const response = await request(app.server)
      .get(`/api/medias/${media.id}/upload`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.media).toBeDefined();
    expect(response.body.media.id).toBe(media.id);
    expect(response.body.media.status).toBe(MediaStatus.UPLOADED);
  });

  it("should return 404 when media does not exist", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .get(`/api/medias/550e8400-e29b-41d4-a716-446655440000/upload`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toBeDefined();
  });

  it("should return 400 when media is not in pending status", async () => {
    const { token } = await authenticateUser(app);

    const mediaData = {
      ...mockMedia,
      key: `test-uploads/already-uploaded-${Date.now()}`,
      status: MediaStatus.UPLOADED,
    };

    const media = await mediaRepository.create(mediaData);
    createdMediaIds.push(media.id);

    const response = await request(app.server)
      .get(`/api/medias/${media.id}/upload`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toBeDefined();
  });

  it("should return 424 when file does not exist in S3", async () => {
    const { token } = await authenticateUser(app);

    const mediaData = {
      ...mockMedia,
      key: `test-uploads/non-existent-file-${Date.now()}`,
    };

    const media = await mediaRepository.create(mediaData);
    createdMediaIds.push(media.id);

    const response = await request(app.server)
      .get(`/api/medias/${media.id}/upload`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(424);
    expect(response.body.message).toBeDefined();
  });

  it("should return 400 for invalid UUID", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .get(`/api/medias/invalid-uuid/upload`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toBeDefined();
  });

  it("should update media with correct S3 metadata", async () => {
    const { token } = await authenticateUser(app);

    const uniqueKey = `test-uploads/metadata-test-${Date.now()}`;
    const testContent = "test content for metadata";
    const mediaData = {
      ...mockMedia,
      key: uniqueKey,
    };

    const media = await mediaRepository.create(mediaData);
    createdMediaIds.push(media.id);

    const putCommand = new PutObjectCommand({
      Key: uniqueKey,
      Bucket: env.SPACES_BUCKET,
      Body: Buffer.from(testContent, "utf-8"),
      ContentType: "text/plain",
      ACL: "public-read",
    });

    await s3.send(putCommand);
    uploadedKeys.push(uniqueKey);

    await waitForS3Object(env.SPACES_BUCKET, uniqueKey);

    const response = await request(app.server)
      .get(`/api/medias/${media.id}/upload`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.media.size).toBe(testContent.length.toString());
    expect(response.body.media.etag).toBeDefined();
    expect(response.body.media.status).toBe(MediaStatus.UPLOADED);
  });
});

async function waitForS3Object(
  bucket: string,
  key: string,
  maxRetries = 10,
  delayMs = 500,
): Promise<void> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const headCommand = new HeadObjectCommand({
        Bucket: bucket,
        Key: key,
      });

      await s3.send(headCommand);
      return;
    } catch {
      if (attempt === maxRetries) {
        throw new Error(
          `Object ${key} not found in S3 after ${maxRetries} attempts`,
        );
      }

      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}
