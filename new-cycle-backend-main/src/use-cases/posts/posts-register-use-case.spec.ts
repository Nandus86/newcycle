import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryPostsRepository } from "@/repositories/in-memory/in-memory-posts-repository.ts";
import {
  PostRegisterUseCase,
  type PostRegisterInput,
} from "./posts-register-use-case.ts";
import { PostAlreadyExistsError } from "../errors/post-already-exists-error.ts";
import { Status } from "@prisma/client";
import { InMemoryMediasRepository } from "@/repositories/in-memory/in-memory-medias-repository.ts";

describe("Post Register Use Case", () => {
  let postRepository: InMemoryPostsRepository;
  let mediaRepository: InMemoryMediasRepository;
  let sut: PostRegisterUseCase;

  const mockPost = {
    id: "post-001",
    slug: "post-001",
    status: Status.DRAFT,
    title: "Post 001",
    content: "<b>Lorem ipsum</b>",
    metaTitle: "Post 001",
    metaDescription: "Lorem ipsum",
    mediaId: null,
    publishedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  } as PostRegisterInput;

  beforeEach(() => {
    postRepository = new InMemoryPostsRepository();
    mediaRepository = new InMemoryMediasRepository();
    sut = new PostRegisterUseCase(postRepository, mediaRepository);
  });

  it("should be able to register a post", async () => {
    const post = await sut.execute(mockPost);

    expect(post.id).toEqual(expect.any(String));
    expect(post.slug).toBe(mockPost.slug);
    expect(post.title).toBe(mockPost.title);
    expect(post.status).toBe(Status.DRAFT);
  });

  it("should sanitize HTML content when registering a post", async () => {
    const postWithUnsafeHTML = {
      ...mockPost,
      content: '<b>Safe content</b><script>alert("XSS")</script>',
    };

    const post = await sut.execute(postWithUnsafeHTML);

    expect(post.content).toBe("<b>Safe content</b>");
    expect(post.content).not.toContain("<script>");
  });

  it("should preserve allowed HTML tags in content", async () => {
    const postWithAllowedHTML = {
      ...mockPost,
      content:
        '<p><strong>Bold</strong> and <em>italic</em> text with <a href="https://example.com">link</a></p>',
    };

    const post = await sut.execute(postWithAllowedHTML);

    expect(post.content).toContain("<strong>");
    expect(post.content).toContain("<em>");
    expect(post.content).toContain('<a href="https://example.com">');
  });

  it("should not be able to register a post with same slug", async () => {
    await sut.execute(mockPost);

    await expect(() =>
      sut.execute({
        ...mockPost,
        id: "post-002",
        title: "Different Title",
      }),
    ).rejects.toBeInstanceOf(PostAlreadyExistsError);
  });

  it("should register posts with different slugs successfully", async () => {
    const firstPost = await sut.execute(mockPost);

    const secondPostData = {
      ...mockPost,
      id: "post-002",
      slug: "post-002",
      title: "Post 002",
    };

    const secondPost = await sut.execute(secondPostData);

    expect(firstPost.id).not.toBe(secondPost.id);
    expect(firstPost.slug).not.toBe(secondPost.slug);
  });

  it("should register post with all statuses", async () => {
    const draftPost = await sut.execute({
      ...mockPost,
      slug: "draft-post",
      status: Status.DRAFT,
    });

    const publishedPost = await sut.execute({
      ...mockPost,
      slug: "published-post",
      status: Status.PUBLISHED,
    });

    expect(draftPost.status).toBe(Status.DRAFT);
    expect(publishedPost.status).toBe(Status.PUBLISHED);
  });

  it("should handle post with minimal required fields", async () => {
    const minimalPost = {
      slug: "minimal-post",
      title: "Minimal Post",
      content: "Simple content",
      status: Status.DRAFT,
    };

    const post = await sut.execute(minimalPost);

    expect(post.slug).toBe(minimalPost.slug);
    expect(post.title).toBe(minimalPost.title);
    expect(post.content).toBe(minimalPost.content);
    expect(post.id).toEqual(expect.any(String));
  });
});
