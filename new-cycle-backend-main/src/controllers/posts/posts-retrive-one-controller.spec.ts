import { app } from "@/app.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { PrismaPostsRepository } from "@/repositories/prisma/prisma-posts-repository.ts";
import { Status } from "@prisma/client";
import { env } from "@/config/env.ts";

describe("Posts Retrieve One Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to retrieve a post", async () => {
    const token = env.SERVER_TOKEN;
    const postRepository = new PrismaPostsRepository();

    const post = await postRepository.create({
      slug: "test-post",
      title: "Test Post",
      content: "This is a test post content",
      status: Status.DRAFT,
      metaTitle: "Test Post Meta Title",
      metaDescription: "Test post meta description",
    });

    const response = await request(app.server)
      .get(`/api/posts/${post.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.post.id).toEqual(post.id);
    expect(response.body.post.slug).toEqual(post.slug);
    expect(response.body.post.title).toEqual(post.title);
    expect(response.body.post.content).toEqual(post.content);
    expect(response.body.post.status).toEqual(post.status);
  });

  it("should return 404 when post does not exist", async () => {
    const token = env.SERVER_TOKEN;
    const nonExistentId = "550e8400-e29b-41d4-a716-446655440000";

    const response = await request(app.server)
      .get(`/api/posts/${nonExistentId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toBeDefined();
  });

  it("should return 400 when id is not a valid UUID", async () => {
    const token = env.SERVER_TOKEN;
    const invalidId = "invalid-uuid";

    const response = await request(app.server)
      .get(`/api/posts/${invalidId}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toBeDefined();
  });
});
