import { app } from "@/app.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { PrismaPostsRepository } from "@/repositories/prisma/prisma-posts-repository.ts";
import { Status, type Post } from "@prisma/client";
import { env } from "@/config/env.ts";

describe("Posts List Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to list posts", async () => {
    const token = env.SERVER_TOKEN;
    const postRepository = new PrismaPostsRepository();

    await postRepository.create({
      slug: "test-post-1",
      title: "Test Post 1",
      content: "This is test post 1 content",
      status: Status.DRAFT,
      metaTitle: "Test Post 1 Meta Title",
      metaDescription: "Test post 1 meta description",
    });

    await postRepository.create({
      slug: "test-post-2",
      title: "Test Post 2",
      content: "This is test post 2 content",
      status: Status.PUBLISHED,
      metaTitle: "Test Post 2 Meta Title",
      metaDescription: "Test post 2 meta description",
    });

    const response = await request(app.server)
      .get("/api/posts")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.posts).toHaveLength(2);
    expect(response.body.posts).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          slug: "test-post-1",
          title: "Test Post 1",
          status: Status.DRAFT,
        }),
        expect.objectContaining({
          slug: "test-post-2",
          title: "Test Post 2",
          status: Status.PUBLISHED,
        }),
      ]),
    );
  });

  it("should be able to list posts with pagination", async () => {
    const token = env.SERVER_TOKEN;
    const postRepository = new PrismaPostsRepository();

    await postRepository.create({
      slug: "pagination-post-1",
      title: "Pagination Post 1",
      content: "Content 1",
      status: Status.DRAFT,
      metaTitle: "Meta Title 1",
      metaDescription: "Meta description 1",
    });

    await postRepository.create({
      slug: "pagination-post-2",
      title: "Pagination Post 2",
      content: "Content 2",
      status: Status.DRAFT,
      metaTitle: "Meta Title 2",
      metaDescription: "Meta description 2",
    });

    await postRepository.create({
      slug: "pagination-post-3",
      title: "Pagination Post 3",
      content: "Content 3",
      status: Status.DRAFT,
      metaTitle: "Meta Title 3",
      metaDescription: "Meta description 3",
    });

    const response = await request(app.server)
      .get("/api/posts?take=2&skip=1")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.posts).toHaveLength(2);
  });

  it("should be able to search posts by title", async () => {
    const token = env.SERVER_TOKEN;
    const postRepository = new PrismaPostsRepository();

    await postRepository.create({
      slug: "search-post-unique",
      title: "Unique Search Post",
      content: "Unique content",
      status: Status.DRAFT,
      metaTitle: "Unique Meta Title",
      metaDescription: "Unique meta description",
    });

    await postRepository.create({
      slug: "another-post",
      title: "Another Post",
      content: "Another content",
      status: Status.DRAFT,
      metaTitle: "Another Meta Title",
      metaDescription: "Another meta description",
    });

    const response = await request(app.server)
      .get("/api/posts?title=Unique Search Post")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.posts).toHaveLength(1);
    expect(response.body.posts[0]).toEqual(
      expect.objectContaining({
        title: "Unique Search Post",
        slug: "search-post-unique",
      }),
    );
  });

  it("should be able to order posts by title", async () => {
    const token = env.SERVER_TOKEN;
    const postRepository = new PrismaPostsRepository();

    await postRepository.create({
      slug: "zebra-post",
      title: "Zebra Post",
      content: "Zebra content",
      status: Status.DRAFT,
      metaTitle: "Zebra Meta Title",
      metaDescription: "Zebra meta description",
    });

    await postRepository.create({
      slug: "alpha-post",
      title: "Alpha Post",
      content: "Alpha content",
      status: Status.DRAFT,
      metaTitle: "Alpha Meta Title",
      metaDescription: "Alpha meta description",
    });

    const response = await request(app.server)
      .get("/api/posts?orderByTitle=asc")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.posts.length).toBeGreaterThanOrEqual(2);

    const alphaPost = response.body.posts.find(
      (post: Post) => post.title === "Alpha Post",
    );
    const zebraPost = response.body.posts.find(
      (post: Post) => post.title === "Zebra Post",
    );

    const alphaIndex = response.body.posts.indexOf(alphaPost);
    const zebraIndex = response.body.posts.indexOf(zebraPost);

    expect(alphaIndex).toBeLessThan(zebraIndex);
  });

  it("should be able to order posts by created date", async () => {
    const token = env.SERVER_TOKEN;
    const postRepository = new PrismaPostsRepository();

    const firstPost = await postRepository.create({
      slug: "first-post-by-date",
      title: "First Post By Date",
      content: "First content",
      status: Status.DRAFT,
      metaTitle: "First Meta Title",
      metaDescription: "First meta description",
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const secondPost = await postRepository.create({
      slug: "second-post-by-date",
      title: "Second Post By Date",
      content: "Second content",
      status: Status.DRAFT,
      metaTitle: "Second Meta Title",
      metaDescription: "Second meta description",
    });

    const response = await request(app.server)
      .get("/api/posts?orderByCreatedAt=desc")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);

    const firstPostInResponse = response.body.posts.find(
      (post: Post) => post.id === firstPost.id,
    );
    const secondPostInResponse = response.body.posts.find(
      (post: Post) => post.id === secondPost.id,
    );

    const firstIndex = response.body.posts.indexOf(firstPostInResponse);
    const secondIndex = response.body.posts.indexOf(secondPostInResponse);

    expect(secondIndex).toBeLessThan(firstIndex);
  });

  it("should return 400 when query parameters are invalid", async () => {
    const token = env.SERVER_TOKEN;

    const response = await request(app.server)
      .get("/api/posts?orderByTitle=invalid")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toBeDefined();
  });

  it("should use default pagination when not specified", async () => {
    const token = env.SERVER_TOKEN;

    const response = await request(app.server)
      .get("/api/posts")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.posts).toBeDefined();
    expect(Array.isArray(response.body.posts)).toBe(true);
    expect(response.body.posts.length).toBeLessThanOrEqual(10);
  });
});
