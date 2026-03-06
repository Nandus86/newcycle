import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { app } from "@/app.ts";
import { PrismaPostsRepository } from "@/repositories/prisma/prisma-posts-repository.ts";
import { env } from "@/config/env.ts";
import { Status } from "@prisma/client";

describe("Posts Retrieve By Slug Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to retrieve a post by slug", async () => {
    const token = env.SERVER_TOKEN;
    const postsRepository = new PrismaPostsRepository();

    const post = await postsRepository.create({
      title: "Post By Slug Test",
      content: "<p>Content for slug test</p>",
      slug: "post-by-slug-test",
      status: Status.PUBLISHED,
    });

    const response = await request(app.server)
      .get(`/api/posts/slug/${post.slug}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.post.id).toEqual(post.id);
    expect(response.body.post.title).toEqual(post.title);
    expect(response.body.post.slug).toEqual(post.slug);
    expect(response.body.post.content).toEqual(post.content);
  });

  it("should return 404 when post slug does not exist", async () => {
    const token = env.SERVER_TOKEN;
    const nonExistentSlug = "non-existent-post-slug";

    const response = await request(app.server)
      .get(`/api/posts/slug/${nonExistentSlug}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body.message).toBeDefined();
  });
});
