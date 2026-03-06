import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { afterAll, beforeAll, describe, expect, it, afterEach } from "vitest";
import request from "supertest";
import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { MediaStatus, MediaType, type Prisma } from "@prisma/client";
import { env } from "@/config/env.ts";
import { s3 } from "@/config/spaces.ts";
import {
  PutObjectCommand,
  HeadObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";

describe("Media Delete Controller (e2e)", () => {
  let mediaRepository: PrismaMediasRepository;
  let createdMediaIds: string[] = [];
  let uploadedKeys: string[] = [];

  const createMockMedia = (
    overrides: Partial<Prisma.MediaCreateInput> = {},
  ): Prisma.MediaCreateInput => ({
    key: `test-deletes/teste-key-${Date.now()}-${Math.random()}`,
    url: "teste-url",
    filename: "teste-filename.png",
    bucket: env.SPACES_BUCKET,
    isPublic: true,
    mimeType: "image/png",
    size: "1024",
    status: MediaStatus.UPLOADED,
    type: MediaType.IMAGE,
    title: null,
    height: null,
    width: null,
    altText: null,
    description: null,
    etag: null,
    ...overrides,
  });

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
        console.warn(`S3 object ${key} already deleted or not found:`, error);
      }
    }

    for (const mediaId of createdMediaIds) {
      try {
        await mediaRepository.delete(mediaId);
      } catch (error) {
        console.warn(`Media ${mediaId} already deleted or not found:`, error);
      }
    }

    uploadedKeys = [];
    createdMediaIds = [];
  });

  it("should be able to delete a media with S3 object", async () => {
    const { token } = await authenticateUser(app);

    const mockMedia = createMockMedia();
    const media = await mediaRepository.create(mockMedia);
    createdMediaIds.push(media.id);

    const putCommand = new PutObjectCommand({
      Key: mockMedia.key,
      Bucket: env.SPACES_BUCKET,
      Body: Buffer.from("test-file-content", "utf-8"),
      ContentType: "image/png",
      ACL: "public-read",
    });

    await s3.send(putCommand);
    uploadedKeys.push(mockMedia.key as string);

    await waitForS3Object(env.SPACES_BUCKET, mockMedia.key as string);

    const response = await request(app.server)
      .delete(`/api/medias/${media.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);
    expect(response.body).toEqual({});

    await expect(mediaRepository.findById(media.id)).resolves.toBeNull();

    await expect(
      checkS3ObjectExists(env.SPACES_BUCKET, mockMedia.key as string),
    ).resolves.toBe(false);

    createdMediaIds = createdMediaIds.filter((id) => id !== media.id);
    uploadedKeys = uploadedKeys.filter((key) => key !== mockMedia.key);
  });

  it("should be able to delete a media without S3 object", async () => {
    const { token } = await authenticateUser(app);

    const mockMedia = createMockMedia({
      key: `test-deletes/no-s3-object-${Date.now()}`,
    });
    const media = await mediaRepository.create(mockMedia);
    createdMediaIds.push(media.id);

    const response = await request(app.server)
      .delete(`/api/medias/${media.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);
    expect(response.body).toEqual({});

    await expect(mediaRepository.findById(media.id)).resolves.toBeNull();

    createdMediaIds = createdMediaIds.filter((id) => id !== media.id);
  });

  it("should return 404 when media does not exist", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .delete(`/api/medias/550e8400-e29b-41d4-a716-446655440000`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toBeDefined();
  });

  it("should return 400 for invalid UUID", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .delete(`/api/medias/invalid-uuid`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toBeDefined();
  });

  it("should handle deletion of media with different statuses", async () => {
    const { token } = await authenticateUser(app);

    const pendingMedia = await mediaRepository.create(
      createMockMedia({
        status: MediaStatus.PENDING,
        key: `test-deletes/pending-${Date.now()}`,
      }),
    );
    createdMediaIds.push(pendingMedia.id);

    const response = await request(app.server)
      .delete(`/api/medias/${pendingMedia.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);

    await expect(mediaRepository.findById(pendingMedia.id)).resolves.toBeNull();

    createdMediaIds = createdMediaIds.filter((id) => id !== pendingMedia.id);
  });

  it("should return 401 when not authenticated", async () => {
    const mockMedia = createMockMedia();
    const media = await mediaRepository.create(mockMedia);
    createdMediaIds.push(media.id);

    const response = await request(app.server).delete(
      `/api/medias/${media.id}`,
    );

    expect(response.status).toBe(401);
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

async function checkS3ObjectExists(
  bucket: string,
  key: string,
): Promise<boolean> {
  try {
    const headCommand = new HeadObjectCommand({
      Bucket: bucket,
      Key: key,
    });

    await s3.send(headCommand);
    return true;
  } catch {
    return false;
  }
}
