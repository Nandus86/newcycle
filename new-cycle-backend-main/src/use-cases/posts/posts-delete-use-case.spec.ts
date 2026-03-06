import { describe, it, expect, beforeEach, vi } from "vitest";
import { PostDeleteUseCase } from "./posts-delete-use-case.ts";
import { InMemoryPostsRepository } from "@/repositories/in-memory/in-memory-posts-repository.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import { Status, type Post } from "@prisma/client";

describe("Post Delete Use Case", () => {
  let postRepository: InMemoryPostsRepository;
  let sut: PostDeleteUseCase;

  const mockPost = {
    id: "post-001",
    slug: "post-001",
    status: Status.DRAFT,
    title: "Post 001",
    content: "<b>Lorem ipsum</b>",
    metaTitle: "Post 001",
    metaDescription: "Lorem ipsum",
    publishedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  } as Post;

  beforeEach(() => {
    postRepository = new InMemoryPostsRepository();
    sut = new PostDeleteUseCase(postRepository);
  });

  it("should be able to delete an existing post", async () => {
    const createdPost = await postRepository.create(mockPost);

    await sut.execute(createdPost.id);

    const deletedPost = await postRepository.findById(createdPost.id);
    expect(deletedPost).toBeNull();
  });

  it("should throw ResourceNotFoundError when trying to delete a non-existing post", async () => {
    await expect(sut.execute("non-existing-id")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });

  it("should throw ResourceNotFoundError when trying to delete a post with empty id", async () => {
    await expect(sut.execute("")).rejects.toBeInstanceOf(ResourceNotFoundError);
  });

  it("should not affect other posts when deleting a specific post", async () => {
    const firstPost = await postRepository.create({
      ...mockPost,
      id: "post-001",
      slug: "post-001",
      title: "First Post",
    });

    const secondPost = await postRepository.create({
      ...mockPost,
      id: "post-002",
      slug: "post-002",
      title: "Second Post",
    });

    const thirdPost = await postRepository.create({
      ...mockPost,
      id: "post-003",
      slug: "post-003",
      title: "Third Post",
    });

    await sut.execute(secondPost.id);

    const remainingFirstPost = await postRepository.findById(firstPost.id);
    const deletedSecondPost = await postRepository.findById(secondPost.id);
    const remainingThirdPost = await postRepository.findById(thirdPost.id);

    expect(remainingFirstPost).toBeTruthy();
    expect(remainingFirstPost?.title).toBe("First Post");
    expect(deletedSecondPost).toBeNull();
    expect(remainingThirdPost).toBeTruthy();
    expect(remainingThirdPost?.title).toBe("Third Post");
  });

  it("should verify post exists before attempting deletion", async () => {
    const createdPost = await postRepository.create(mockPost);

    const findByIdSpy = vi.spyOn(postRepository, "findById");
    const deleteSpy = vi.spyOn(postRepository, "delete");

    await sut.execute(createdPost.id);

    expect(findByIdSpy).toHaveBeenCalledWith(createdPost.id);
    expect(deleteSpy).toHaveBeenCalledWith(createdPost.id);
  });
});
