import { describe, it, expect, beforeEach, vi } from "vitest";
import { InMemoryBannersRepository } from "@/repositories/in-memory/in-memory-banners-repository.ts";
import { BannerRetrieveOneUseCase } from "./banners-retrieve-one-use-case.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

describe("Banner Retrieve One Use Case", () => {
  let repository: InMemoryBannersRepository;
  let sut: BannerRetrieveOneUseCase;

  beforeEach(() => {
    repository = new InMemoryBannersRepository();
    sut = new BannerRetrieveOneUseCase(repository);
  });

  it("should return the banner when it exists", async () => {
    const created = await repository.create({
      media: { connect: { id: "media-id-1" } },
      link: "https://example.com/banner",
    });

    const result = await sut.execute(created.id);

    expect(result).toMatchObject({
      id: created.id,
      mediaId: "media-id-1",
      link: "https://example.com/banner",
    });

    expect(result.createdAt).toBeInstanceOf(Date);
    expect(result.updatedAt).toBeInstanceOf(Date);
  });

  it("should call repository.findById with the correct id", async () => {
    const spy = vi.spyOn(repository, "findById");

    const created = await repository.create({
      media: { connect: { id: "media-id-2" } },
      link: "https://example.com/banner2",
    });

    await sut.execute(created.id);

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy).toHaveBeenCalledWith(created.id);
  });

  it("should throw ResourceNotFoundError when banner does not exist", async () => {
    await expect(sut.execute("non-existent-id")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});
