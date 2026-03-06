import { app } from "@/app.ts";
import { env } from "@/config/env.ts";
import { PrismaMediasRepository } from "@/repositories/prisma/prisma-medias-repository.ts";
import { PrismaPostsRepository } from "@/repositories/prisma/prisma-posts-repository.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { MediaStatus, MediaType, Status, type Prisma } from "@prisma/client";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

describe("Posts Update Controller (e2e)", () => {
  const mockPost: Prisma.PostCreateInput = {
    title: "Test Post",
    content: "<p>Test content</p>",
    slug: "test-post",
    status: Status.DRAFT,
    metaTitle: "Test Meta Title",
    metaDescription: "Test meta description",
    publishedAt: new Date(),
  };

  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to update a post", async () => {
    const { token } = await authenticateUser(app);
    const postRepository = new PrismaPostsRepository();

    const post = await postRepository.create({
      ...mockPost,
      slug: "original-post",
    });

    const response = await request(app.server)
      .put(`/api/posts/${post.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Updated Post Title",
        content: "<p>Updated content</p>",
        slug: "updated-post",
        status: "PUBLISHED",
        metaTitle: "Updated Meta Title",
        metaDescription: "Updated meta description",
        publishedAt: "2025-01-15T10:00:00Z",
      });

    expect(response.status).toBe(200);
    expect(response.body.post.id).toBe(post.id);
    expect(response.body.post.title).toBe("Updated Post Title");
    expect(response.body.post.content).toBe("<p>Updated content</p>");
    expect(response.body.post.slug).toBe("updated-post");
    expect(response.body.post.status).toBe("PUBLISHED");
    expect(response.body.post.metaTitle).toBe("Updated Meta Title");
    expect(response.body.post.metaDescription).toBe("Updated meta description");
    expect(response.body.post.createdAt).toBeDefined();
    expect(response.body.post.updatedAt).toBeDefined();
  });

  it("should be able to update a post with mediaId", async () => {
    const { token } = await authenticateUser(app);
    const postRepository = new PrismaPostsRepository();
    const mediaRepository = new PrismaMediasRepository();

    const media = await mediaRepository.create({
      key: "test-media-key",
      url: "https://test-bucket.test.com/test-media.jpg",
      filename: "test-media.jpg",
      bucket: env.SPACES_BUCKET,
      isPublic: true,
      mimeType: "image/jpeg",
      size: "2048",
      status: MediaStatus.UPLOADED,
      type: MediaType.IMAGE,
    });

    const post = await postRepository.create({
      ...mockPost,
      slug: "post-with-media",
    });

    const response = await request(app.server)
      .put(`/api/posts/${post.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Post with Media",
        content: "<p>Content with media</p>",
        slug: "post-with-media-updated",
        status: "PUBLISHED",
        mediaId: media.id,
        publishedAt: "2025-01-15T10:00:00Z",
      });

    expect(response.status).toBe(200);
    expect(response.body.post.mediaId).toBe(media.id);
  });

  it("should sanitize HTML content when updating", async () => {
    const { token } = await authenticateUser(app);
    const postRepository = new PrismaPostsRepository();

    const post = await postRepository.create({
      ...mockPost,
      slug: "sanitize-test",
    });

    const response = await request(app.server)
      .put(`/api/posts/${post.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Sanitize Test",
        content: '<p>Safe content</p><script>alert("XSS")</script>',
        slug: "sanitize-test-updated",
        status: "DRAFT",
        publishedAt: "2025-01-15T10:00:00Z",
      });

    expect(response.status).toBe(200);
    expect(response.body.post.content).toBe("<p>Safe content</p>");
    expect(response.body.post.content).not.toContain("<script>");
  });

  it("should return 404 when post does not exist", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .put("/api/posts/non-existent-id")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Non-existent Post",
        content: "<p>Content</p>",
        slug: "non-existent",
        status: "DRAFT",
        publishedAt: "2025-01-15T10:00:00Z",
      });

    expect(response.status).toBe(404);
  });

  it("should return 409 when slug already exists on another post", async () => {
    const { token } = await authenticateUser(app);
    const postRepository = new PrismaPostsRepository();

    await postRepository.create({
      ...mockPost,
      slug: "existing-slug",
      title: "First Post",
    });

    const secondPost = await postRepository.create({
      ...mockPost,
      slug: "second-post",
      title: "Second Post",
    });

    const response = await request(app.server)
      .put(`/api/posts/${secondPost.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Updated Second Post",
        content: "<p>Updated content</p>",
        slug: "existing-slug",
        status: "DRAFT",
        publishedAt: "2025-01-15T10:00:00Z",
      });

    expect(response.status).toBe(409);
  });

  it("should allow updating post keeping the same slug", async () => {
    const { token } = await authenticateUser(app);
    const postRepository = new PrismaPostsRepository();

    const post = await postRepository.create({
      ...mockPost,
      slug: "same-slug-test",
    });

    const response = await request(app.server)
      .put(`/api/posts/${post.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Updated Title",
        content: "<p>Updated content</p>",
        slug: "same-slug-test",
        status: "PUBLISHED",
        publishedAt: "2025-01-15T10:00:00Z",
      });

    expect(response.status).toBe(200);
    expect(response.body.post.title).toBe("Updated Title");
    expect(response.body.post.slug).toBe("same-slug-test");
  });

  it("should return 400 for invalid data", async () => {
    const { token } = await authenticateUser(app);
    const postRepository = new PrismaPostsRepository();

    const post = await postRepository.create({
      ...mockPost,
      slug: "validation-test",
    });

    const response = await request(app.server)
      .put(`/api/posts/${post.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "",
        content: "<p>Content</p>",
        slug: "validation-test",
        status: "INVALID_STATUS",
      });

    expect(response.status).toBe(400);
  });
});
