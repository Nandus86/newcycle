import { app } from "@/app.ts";
import { authenticateUser } from "@/utils/test/authenticate-user.ts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { Status } from "@prisma/client";
import { PrismaPostsRepository } from "@/repositories/prisma/prisma-posts-repository.ts";

describe("Post Update Status Controller (e2e)", () => {
  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("should be able to update a post status flag", async () => {
    const { token } = await authenticateUser(app);
    const postsRepository = new PrismaPostsRepository();

    const post = await postsRepository.create({
      title: "Post teste",
      content: "<b>conteúdo</b>",
      slug: "post-teste",
      status: Status.DRAFT,
    });

    const response = await request(app.server)
      .patch(`/api/posts/${post.id}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "PUBLISHED" });

    expect(response.status).toBe(200);
    expect(response.body.post.status).toBe(Status.PUBLISHED);
  });

  it("should not be able to update a post status with wrong id", async () => {
    const { token } = await authenticateUser(app);
    const wrongId = "84c850eb-bb60-409d-ab87-d99d8e94fa04";

    const response = await request(app.server)
      .patch(`/api/posts/${wrongId}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "DRAFT" });

    expect(response.status).toBe(404);
  });

  it("should not be able to update a post status with wrong body", async () => {
    const { token } = await authenticateUser(app);
    const postsRepository = new PrismaPostsRepository();

    const post = await postsRepository.create({
      title: "Prodaw",
      content: "teste",
      slug: "prodaw",
      status: Status.DRAFT,
    });

    const response = await request(app.server)
      .patch(`/api/posts/${post.id}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: 123 });

    expect(response.status).toBe(400);
  });
});
