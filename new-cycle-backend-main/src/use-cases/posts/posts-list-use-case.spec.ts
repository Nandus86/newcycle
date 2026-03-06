import { describe, it, expect, beforeEach, vi } from "vitest";
import { PostListUseCase } from "./posts-list-use-case.ts";
import { InMemoryPostsRepository } from "@/repositories/in-memory/in-memory-posts-repository.ts";
import { Status, type Post } from "@prisma/client";

describe("Post List Use Case", () => {
  let postRepository: InMemoryPostsRepository;
  let sut: PostListUseCase;

  const mockPosts = [
    {
      id: "post-001",
      slug: "post-001",
      status: Status.PUBLISHED,
      title: "First Post",
      content: "<p>First post content</p>",
      metaTitle: "First Post",
      metaDescription: "First post description",
      publishedAt: new Date("2024-01-01"),
      createdAt: new Date("2024-01-01"),
      updatedAt: new Date("2024-01-01"),
    } as Post,
    {
      id: "post-002",
      slug: "post-002",
      status: Status.DRAFT,
      title: "Second Post",
      content: "<p>Second post content</p>",
      metaTitle: "Second Post",
      metaDescription: "Second post description",
      publishedAt: new Date("2024-01-02"),
      createdAt: new Date("2024-01-02"),
      updatedAt: new Date("2024-01-02"),
    } as Post,
    {
      id: "post-003",
      slug: "post-003",
      status: Status.PUBLISHED,
      title: "Third Post",
      content: "<p>Third post content</p>",
      metaTitle: "Third Post",
      metaDescription: "Third post description",
      publishedAt: new Date("2024-01-03"),
      createdAt: new Date("2024-01-03"),
      updatedAt: new Date("2024-01-03"),
    } as Post,
  ];

  beforeEach(() => {
    postRepository = new InMemoryPostsRepository();
    sut = new PostListUseCase(postRepository);
  });

  it("should be able to list all posts", async () => {
    for (const post of mockPosts) {
      await postRepository.create(post);
    }

    const result = await sut.execute();

    expect(result.posts).toHaveLength(3);
    expect(result.posts[0].title).toBe("First Post");
    expect(result.posts[1].title).toBe("Second Post");
    expect(result.posts[2].title).toBe("Third Post");
    expect(result.total).toBe(3);
  });

  it("should return empty array when no posts exist", async () => {
    const result = await sut.execute();

    expect(result.posts).toEqual([]);
    expect(result.posts).toHaveLength(0);
    expect(result.total).toBe(0);
  });

  it("should apply default pagination when take and skip are not provided", async () => {
    for (let i = 1; i <= 15; i++) {
      await postRepository.create({
        ...mockPosts[0],
        id: `post-${i.toString().padStart(3, "0")}`,
        slug: `post-${i.toString().padStart(3, "0")}`,
        title: `Post ${i}`,
      });
    }

    const findManySpy = vi.spyOn(postRepository, "findMany");

    await sut.execute();

    expect(findManySpy).toHaveBeenCalledWith(undefined, undefined, 10, 0);
  });

  it("should respect custom take parameter", async () => {
    for (const post of mockPosts) {
      await postRepository.create(post);
    }

    const result = await sut.execute(undefined, undefined, 2);

    expect(result.posts).toHaveLength(2);
    expect(result.total).toBe(3);
  });

  it("should respect custom skip parameter", async () => {
    for (const post of mockPosts) {
      await postRepository.create(post);
    }

    const findManySpy = vi.spyOn(postRepository, "findMany");

    await sut.execute(undefined, undefined, 10, 1);

    expect(findManySpy).toHaveBeenCalledWith(undefined, undefined, 10, 1);
  });

  it("should apply where filter correctly", async () => {
    for (const post of mockPosts) {
      await postRepository.create(post);
    }

    const result = await sut.execute({ title: "First Post" });

    expect(result.posts).toHaveLength(1);
    expect(result.posts[0].title).toBe("First Post");
    expect(result.total).toBe(1);
  });

  it("should apply orderBy correctly", async () => {
    for (const post of mockPosts) {
      await postRepository.create(post);
    }

    const findManySpy = vi.spyOn(postRepository, "findMany");

    await sut.execute(undefined, { title: "asc" });

    expect(findManySpy).toHaveBeenCalledWith(
      undefined,
      { title: "asc" },
      10,
      0,
    );
  });

  it("should handle complex query with all parameters", async () => {
    for (const post of mockPosts) {
      await postRepository.create(post);
    }

    const findManySpy = vi.spyOn(postRepository, "findMany");

    await sut.execute(
      { status: Status.PUBLISHED },
      { createdAt: "desc" },
      5,
      1,
    );

    expect(findManySpy).toHaveBeenCalledWith(
      { status: Status.PUBLISHED },
      { createdAt: "desc" },
      5,
      1,
    );
  });

  it("should use default values when take and skip undefined", async () => {
    for (const post of mockPosts) {
      await postRepository.create(post);
    }

    const findManySpy = vi.spyOn(postRepository, "findMany");

    await sut.execute(undefined, undefined);

    expect(findManySpy).toHaveBeenCalledWith(undefined, undefined, 10, 0);
  });

  it("should use default values when take is 0", async () => {
    for (const post of mockPosts) {
      await postRepository.create(post);
    }

    const findManySpy = vi.spyOn(postRepository, "findMany");

    await sut.execute(undefined, undefined, 0);

    expect(findManySpy).toHaveBeenCalledWith(undefined, undefined, 0, 0);
  });

  it("should use default values when skip is 0", async () => {
    for (const post of mockPosts) {
      await postRepository.create(post);
    }

    const findManySpy = vi.spyOn(postRepository, "findMany");

    await sut.execute(undefined, undefined, 5, 0);

    expect(findManySpy).toHaveBeenCalledWith(undefined, undefined, 5, 0);
  });

  it("should handle large datasets with pagination", async () => {
    for (let i = 1; i <= 25; i++) {
      await postRepository.create({
        ...mockPosts[0],
        id: `post-${i.toString().padStart(3, "0")}`,
        slug: `post-${i.toString().padStart(3, "0")}`,
        title: `Post ${i}`,
      });
    }

    const result = await sut.execute(undefined, undefined, 10, 10);

    expect(result.posts).toHaveLength(10);
    expect(result.total).toBe(25);
  });
});
