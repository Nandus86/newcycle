import { Status } from "@prisma/client";
import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryPostsRepository } from "@/repositories/in-memory/in-memory-posts-repository.ts";
import { PostRetrieveOneUseCase } from "./posts-retrieve-one-use-case.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

describe("Post Retrieve One Use Case", () => {
  let postRepository: InMemoryPostsRepository;
  let sut: PostRetrieveOneUseCase;

  const mockPost = {
    title: "Test Post",
    content: "<p>Test post content</p>",
    slug: "test-post",
    status: Status.PUBLISHED,
    metaTitle: "Test Post Meta",
    metaDescription: "Test post meta description",
    publishedAt: new Date(),
  };

  beforeEach(() => {
    postRepository = new InMemoryPostsRepository();
    sut = new PostRetrieveOneUseCase(postRepository);
  });

  it("should be able to retrieve a post by id", async () => {
    const createdPost = await postRepository.create(mockPost);

    const retrievedPost = await sut.execute(createdPost.id);

    expect(retrievedPost).toBeDefined();
    expect(retrievedPost.id).toBe(createdPost.id);
    expect(retrievedPost.title).toBe("Test Post");
    expect(retrievedPost.content).toBe("<p>Test post content</p>");
    expect(retrievedPost.status).toBe(Status.PUBLISHED);

    expect(retrievedPost).toHaveProperty("featuredImage");
    expect(retrievedPost.featuredImage).toBeNull();
  });

  it("should be able to retrieve a post with featuredImage", async () => {
    const createdPost = await postRepository.create({
      ...mockPost,
      featuredImage: {
        connect: {
          id: "media-123",
        },
      },
    });

    const retrievedPost = await sut.execute(createdPost.id);

    expect(retrievedPost).toBeDefined();
    expect(retrievedPost.id).toBe(createdPost.id);
    expect(retrievedPost.title).toBe("Test Post");

    expect(retrievedPost.featuredImage).toBeDefined();
    expect(retrievedPost.featuredImage).not.toBeNull();
    expect(retrievedPost.featuredImage?.id).toBe("media-123");
    expect(retrievedPost.featuredImage?.url).toContain("media-123");
    expect(retrievedPost.featuredImage?.mimeType).toBe("image/jpeg");
    expect(retrievedPost.featuredImage?.filename).toBe("test.jpg");
  });

  it("should throw ResourceNotFoundError when post does not exist", async () => {
    await expect(sut.execute("non-existent-id")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });

  it("should return post without featuredImage when mediaId is null", async () => {
    const postWithoutMedia = await postRepository.create({
      ...mockPost,
      slug: "post-without-media",
    });

    const retrievedPost = await sut.execute(postWithoutMedia.id);

    expect(retrievedPost).toBeDefined();
    expect(retrievedPost.id).toBe(postWithoutMedia.id);
    expect(retrievedPost.featuredImage).toBeNull();
  });
});
