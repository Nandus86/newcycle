import { app } from "@/app.ts";
import { PrismaPostsRepository } from "@/repositories/prisma/prisma-posts-repository.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";

describe("Posts Delete Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to delete a post", async () => {
    const { token } = await authenticateUser(app);
    const postRepository = new PrismaPostsRepository();

    const post = await postRepository.create({
      title: "Post to Delete",
      content: "This post will be deleted",
      slug: "post-to-delete",
      status: "DRAFT",
    });

    const response = await request(app.server)
      .delete(`/api/posts/${post.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);
    expect(response.body).toEqual({});

    // Verify that the post was actually deleted
    const deletedPost = await postRepository.findById(post.id);
    expect(deletedPost).toBeNull();
  });

  it("should return 404 when trying to delete a non-existing post", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .delete("/api/posts/550e8400-e29b-41d4-a716-446655440000")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 400 when post id is not a valid UUID", async () => {
    const { token } = await authenticateUser(app);

    const response = await request(app.server)
      .delete("/api/posts/invalid-uuid")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message");
  });

  it("should return 401 when no authorization token is provided", async () => {
    const postRepository = new PrismaPostsRepository();

    const post = await postRepository.create({
      title: "Post to Delete",
      content: "This post will be deleted",
      slug: "post-to-delete-no-auth",
      status: "DRAFT",
    });

    const response = await request(app.server).delete(`/api/posts/${post.id}`);

    expect(response.status).toBe(401);
  });

  it("should return 401 when an invalid authorization token is provided", async () => {
    const postRepository = new PrismaPostsRepository();

    const post = await postRepository.create({
      title: "Post to Delete",
      content: "This post will be deleted",
      slug: "post-to-delete-invalid-token",
      status: "DRAFT",
    });

    const response = await request(app.server)
      .delete(`/api/posts/${post.id}`)
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });

  it("should be able to delete posts with different statuses", async () => {
    const { token } = await authenticateUser(app);
    const postRepository = new PrismaPostsRepository();

    // Test deleting a DRAFT post
    const draftPost = await postRepository.create({
      title: "Draft Post",
      content: "Draft content",
      slug: "draft-post-delete",
      status: "DRAFT",
    });

    const draftResponse = await request(app.server)
      .delete(`/api/posts/${draftPost.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(draftResponse.status).toBe(204);

    // Test deleting a PUBLISHED post
    const publishedPost = await postRepository.create({
      title: "Published Post",
      content: "Published content",
      slug: "published-post-delete",
      status: "PUBLISHED",
    });

    const publishedResponse = await request(app.server)
      .delete(`/api/posts/${publishedPost.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(publishedResponse.status).toBe(204);
  });

  it("should handle deletion of post with all optional fields", async () => {
    const { token } = await authenticateUser(app);
    const postRepository = new PrismaPostsRepository();

    const post = await postRepository.create({
      title: "Complete Post",
      content: "Complete content",
      slug: "complete-post-delete",
      status: "PUBLISHED",
      metaTitle: "Complete Meta Title",
      metaDescription: "Complete meta description",
      publishedAt: new Date(),
    });

    const response = await request(app.server)
      .delete(`/api/posts/${post.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);

    // Verify deletion
    const deletedPost = await postRepository.findById(post.id);
    expect(deletedPost).toBeNull();
  });

  it("should return empty body on successful deletion", async () => {
    const { token } = await authenticateUser(app);
    const postRepository = new PrismaPostsRepository();

    const post = await postRepository.create({
      title: "Post for Empty Body Test",
      content: "Content for empty body test",
      slug: "empty-body-test",
      status: "DRAFT",
    });

    const response = await request(app.server)
      .delete(`/api/posts/${post.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(204);
    expect(response.text).toBe("");
    expect(Object.keys(response.body)).toHaveLength(0);
  });
});
