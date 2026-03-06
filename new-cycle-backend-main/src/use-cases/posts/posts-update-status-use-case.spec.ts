import { beforeEach, describe, expect, it } from "vitest";
import { Status } from "@prisma/client";

import { PostsUpdateStatusUseCase } from "./posts-update-status-use-case.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { InMemoryPostsRepository } from "@/repositories/in-memory/in-memory-posts-repository.ts";

describe("Update Post Status Use Case", () => {
  let postsRepository: InMemoryPostsRepository;
  let sut: PostsUpdateStatusUseCase;

  beforeEach(() => {
    postsRepository = new InMemoryPostsRepository();
    sut = new PostsUpdateStatusUseCase(postsRepository);
  });

  it("should update posts status", async () => {
    const p = await postsRepository.create({
      title: "P",
      content: "B",
      slug: "p",
      status: Status.DRAFT,
    });

    const updated = await sut.execute(p.id, Status.PUBLISHED);

    expect(updated.id).toBe(p.id);
    expect(updated.status).toBe(Status.PUBLISHED);
  });

  it("should throw ResourceNotFoundError when posts does not exist", async () => {
    await expect(
      sut.execute("non-existent-id", Status.PUBLISHED),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });
});
