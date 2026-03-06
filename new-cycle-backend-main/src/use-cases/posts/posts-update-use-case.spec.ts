import { describe, it, expect, beforeEach, vi } from "vitest";
import { PostUpdateUseCase } from "./posts-update-use-case.ts";
import { InMemoryPostsRepository } from "@/repositories/in-memory/in-memory-posts-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import { PostAlreadyExistsError } from "../errors/post-already-exists-error.ts";
import { Status, type Post } from "@prisma/client";

vi.mock("@/utils/sanitize-rich-text.ts", () => ({
  sanitizeRichText: vi.fn((content: string) => {
    return content.replace(/<script[^>]*>.*?<\/script>/gi, "");
  }),
}));

describe("Post Update Use Case", () => {
  let postRepository: InMemoryPostsRepository;
  let sut: PostUpdateUseCase;

  const mockPost = {
    id: "post-001",
    slug: "original-post",
    status: Status.DRAFT,
    title: "Original Post",
    content: "<p>Original content</p>",
    metaTitle: "Original Meta Title",
    metaDescription: "Original meta description",
    publishedAt: new Date("2024-01-01"),
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  } as Post;

  beforeEach(() => {
    postRepository = new InMemoryPostsRepository();
    sut = new PostUpdateUseCase(postRepository);
    vi.clearAllMocks();
  });

  it("should be able to update an existing post", async () => {
    const createdPost = await postRepository.create(mockPost);

    const updateData = {
      title: "Updated Post Title",
      content: "<p>Updated content</p>",
      status: Status.PUBLISHED,
    };

    const updatedPost = await sut.execute(createdPost.id, updateData);

    expect(updatedPost.title).toBe("Updated Post Title");
    expect(updatedPost.content).toBe("<p>Updated content</p>");
    expect(updatedPost.status).toBe(Status.PUBLISHED);
    expect(updatedPost.id).toBe(createdPost.id);
  });

  it("should throw ResourceNotFoundError when post does not exist", async () => {
    const updateData = {
      title: "Updated Title",
    };

    await expect(
      sut.execute("non-existing-id", updateData),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should throw PostAlreadyExistsError when slug already exists on another post", async () => {
    await postRepository.create(mockPost);
    const secondPost = await postRepository.create({
      ...mockPost,
      id: "post-002",
      slug: "second-post",
      title: "Second Post",
    });

    const updateData = {
      slug: "original-post",
    };

    await expect(sut.execute(secondPost.id, updateData)).rejects.toBeInstanceOf(
      PostAlreadyExistsError,
    );
  });

  it("should sanitize HTML content when updating", async () => {
    const createdPost = await postRepository.create(mockPost);

    const updateData = {
      content: '<p>Safe content</p><script>alert("XSS")</script>',
    };

    const updatedPost = await sut.execute(createdPost.id, updateData);

    expect(updatedPost.content).toBe("<p>Safe content</p>");
    expect(updatedPost.content).not.toContain("<script>");
  });

  it("should preserve content when content is not provided", async () => {
    const createdPost = await postRepository.create(mockPost);

    const updateData = {
      title: "New Title Only",
    };

    const updatedPost = await sut.execute(createdPost.id, updateData);

    expect(updatedPost.title).toBe("New Title Only");
    expect(updatedPost.content).toBe("<p>Original content</p>");
  });

  it("should update updatedAt timestamp", async () => {
    const createdPost = await postRepository.create(mockPost);
    const originalUpdatedAt = createdPost.updatedAt;

    vi.useFakeTimers();
    const futureDate = new Date("2024-12-31T23:59:59Z");
    vi.setSystemTime(futureDate);

    const updateData = {
      title: "Updated Title",
    };

    const updatedPost = await sut.execute(createdPost.id, updateData);

    expect(updatedPost.updatedAt).toEqual(futureDate);
    expect(updatedPost.updatedAt).not.toEqual(originalUpdatedAt);

    vi.useRealTimers();
  });

  it("should call repository methods with correct parameters", async () => {
    const createdPost = await postRepository.create(mockPost);

    const findByIdSpy = vi.spyOn(postRepository, "findById");
    const findBySlugSpy = vi.spyOn(postRepository, "findBySlug");
    const updateSpy = vi.spyOn(postRepository, "update");

    const updateData = {
      title: "New Title",
      slug: "new-slug",
    };

    await sut.execute(createdPost.id, updateData);

    expect(findByIdSpy).toHaveBeenCalledWith(createdPost.id);
    expect(findBySlugSpy).toHaveBeenCalledWith("new-slug");
    expect(updateSpy).toHaveBeenCalledWith(
      createdPost.id,
      expect.objectContaining({
        slug: "new-slug",
        title: "New Title",
      }),
    );
  });

  it("should update all post properties", async () => {
    const createdPost = await postRepository.create(mockPost);

    const updateData = {
      title: "Completely New Title",
      slug: "completely-new-slug",
      content: "<h1>New Content</h1><p>With paragraphs</p>",
      metaTitle: "New Meta Title",
      metaDescription: "New meta description",
      status: Status.PUBLISHED,
      publishedAt: new Date("2024-06-15"),
    };

    const updatedPost = await sut.execute(createdPost.id, updateData);

    expect(updatedPost.title).toBe("Completely New Title");
    expect(updatedPost.slug).toBe("completely-new-slug");
    expect(updatedPost.content).toBe(
      "<h1>New Content</h1><p>With paragraphs</p>",
    );
    expect(updatedPost.metaTitle).toBe("New Meta Title");
    expect(updatedPost.metaDescription).toBe("New meta description");
    expect(updatedPost.status).toBe(Status.PUBLISHED);
    expect(updatedPost.publishedAt).toEqual(new Date("2024-06-15"));
  });

  it("should allow updating to same slug of the same post", async () => {
    const createdPost = await postRepository.create(mockPost);

    const updatedPost = sut.execute(createdPost.id, {
      title: "Title XYZ",
      slug: mockPost.slug,
    });

    expect((await updatedPost).title).toEqual("Title XYZ");
  });

  it("should handle partial updates", async () => {
    const createdPost = await postRepository.create(mockPost);

    const updateData = {
      status: Status.PUBLISHED,
    };

    const updatedPost = await sut.execute(createdPost.id, updateData);

    expect(updatedPost.status).toBe(Status.PUBLISHED);
    expect(updatedPost.title).toBe("Original Post");
    expect(updatedPost.content).toBe("<p>Original content</p>");
    expect(updatedPost.slug).toBe("original-post");
  });

  it("should handle empty update data", async () => {
    const createdPost = await postRepository.create(mockPost);

    const updateData = {};

    const updatedPost = await sut.execute(createdPost.id, updateData);

    expect(updatedPost.title).toBe("Original Post");
    expect(updatedPost.content).toBe("<p>Original content</p>");
    expect(updatedPost.updatedAt).toBeInstanceOf(Date);
  });
});
