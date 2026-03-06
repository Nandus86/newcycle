import { describe, it, expect, beforeEach } from "vitest";
import { PostRetrieveBySlugUseCase } from "./posts-retrieve-by-slug-use-case.ts";
import { InMemoryPostsRepository } from "@/repositories/in-memory/in-memory-posts-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { Status } from "@prisma/client";

describe("Post Retrieve By Slug Use Case", () => {
  let postRepository: InMemoryPostsRepository;
  let sut: PostRetrieveBySlugUseCase;

  beforeEach(() => {
    postRepository = new InMemoryPostsRepository();
    sut = new PostRetrieveBySlugUseCase(postRepository);
  });

  it("should be able to retrieve a post by slug", async () => {
    const createdPost = await postRepository.create({
      title: "Test Post",
      content: "<p>Test post content</p>",
      slug: "test-post",
      status: Status.PUBLISHED,
    });

    const retrievedPost = await sut.execute("test-post");

    expect(retrievedPost).toBeDefined();
    expect(retrievedPost.id).toBe(createdPost.id);
    expect(retrievedPost.title).toBe("Test Post");
    expect(retrievedPost.slug).toBe("test-post");
    expect(retrievedPost.content).toBe("<p>Test post content</p>");
  });

  it("should throw ResourceNotFoundError when post slug does not exist", async () => {
    await expect(sut.execute("non-existent-slug")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});
