import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { PrismaPostsRepository } from "@/repositories/prisma/prisma-posts-repository.ts";

describe("Posts Register Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to register a post", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post("/api/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "My First Post",
        content: "<p>This is the content of my first post</p>",
        slug: "my-first-post",
        status: "DRAFT",
        metaTitle: "My First Post - Meta Title",
        metaDescription: "This is the meta description for my first post",
        publishedAt: new Date().toISOString(),
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("post");
    expect(response.body.post).toHaveProperty("id");
    expect(response.body.post.title).toBe("My First Post");
    expect(response.body.post.slug).toBe("my-first-post");
    expect(response.body.post.status).toBe("DRAFT");
    expect(response.body.post.content).toBe(
      "<p>This is the content of my first post</p>",
    );
    expect(response.body.post.metaTitle).toBe("My First Post - Meta Title");
    expect(response.body.post.metaDescription).toBe(
      "This is the meta description for my first post",
    );
  });

  it("should be able to register a post with minimal required fields", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post("/api/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Minimal Post",
        content: "Simple content",
        slug: "minimal-post",
        status: "PUBLISHED",
      });

    expect(response.status).toBe(201);
    expect(response.body.post.title).toBe("Minimal Post");
    expect(response.body.post.content).toBe("Simple content");
    expect(response.body.post.slug).toBe("minimal-post");
    expect(response.body.post.status).toBe("PUBLISHED");
  });

  it("should automatically slugify the slug field", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post("/api/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Post with Special Characters",
        content: "Content with special chars",
        slug: "Post with Special Characters & Symbols",
        status: "DRAFT",
      });

    expect(response.status).toBe(201);
    expect(response.body.post.slug).toBe(
      "post-with-special-characters-and-symbols",
    );
  });

  it("should sanitize HTML content when registering a post", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post("/api/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Post with HTML",
        content: '<p>Safe content</p><script>alert("XSS")</script>',
        slug: "post-with-html",
        status: "DRAFT",
      });

    expect(response.status).toBe(201);
    expect(response.body.post.content).toBe("<p>Safe content</p>");
    expect(response.body.post.content).not.toContain("<script>");
  });

  it("should return 400 when required fields are missing", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post("/api/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Post without content",
        slug: "post-without-content",
        status: "DRAFT",
        // Missing required 'content' field
      });

    expect(response.status).toBe(400);
  });

  it("should return 400 when status is invalid", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post("/api/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Post with invalid status",
        content: "Some content",
        slug: "post-invalid-status",
        status: "INVALID_STATUS",
      });

    expect(response.status).toBe(400);
  });

  it("should return 400 when mediaId is not a valid UUID", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .post("/api/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Post with invalid mediaId",
        content: "Some content",
        slug: "post-invalid-media-id",
        status: "DRAFT",
        mediaId: "invalid-uuid",
      });

    expect(response.status).toBe(400);
  });

  it("should return 409 when trying to register a post with existing slug", async () => {
    const { token } = await authenticateUser(app);
    const postRepository = new PrismaPostsRepository();

    // Create a post with a specific slug
    await postRepository.create({
      title: "First Post",
      content: "First content",
      slug: "duplicate-slug",
      status: "DRAFT",
    });

    const response = await request(app.server)
      .post("/api/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Second Post",
        content: "Second content",
        slug: "duplicate-slug",
        status: "DRAFT",
      });

    expect(response.status).toBe(409);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 401 when no authorization token is provided", async () => {
    const response = await request(app.server).post("/api/posts").send({
      title: "Unauthorized Post",
      content: "Content without auth",
      slug: "unauthorized-post",
      status: "DRAFT",
    });

    expect(response.status).toBe(401);
  });

  it("should return 401 when an invalid authorization token is provided", async () => {
    const response = await request(app.server)
      .post("/api/posts")
      .set("Authorization", "Bearer invalid-token")
      .send({
        title: "Post with invalid token",
        content: "Content with invalid token",
        slug: "post-invalid-token",
        status: "DRAFT",
      });

    expect(response.status).toBe(401);
  });

  it("should set default publishedAt when not provided", async () => {
    const { token } = await authenticateUser(app);

    const beforeRequest = new Date();

    const response = await request(app.server)
      .post("/api/posts")
      .set("Authorization", `Bearer ${token}`)
      .send({
        title: "Post without publishedAt",
        content: "Content without date",
        slug: "post-without-date",
        status: "DRAFT",
      });

    const afterRequest = new Date();

    expect(response.status).toBe(201);
    expect(response.body.post.publishedAt).toBeDefined();

    const publishedAt = new Date(response.body.post.publishedAt);
    expect(publishedAt.getTime()).toBeGreaterThanOrEqual(
      beforeRequest.getTime(),
    );
    expect(publishedAt.getTime()).toBeLessThanOrEqual(afterRequest.getTime());
  });
});
