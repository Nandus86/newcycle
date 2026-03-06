import { describe, it, expect, beforeEach } from "vitest";
import { BannerDeleteUseCase } from "./banners-delete-use-case.ts";
import { InMemoryBannersRepository } from "@/repositories/in-memory/in-memory-banners-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

let bannersRepository: InMemoryBannersRepository;
let sut: BannerDeleteUseCase;

describe("Banner Delete Use Case", () => {
  beforeEach(() => {
    bannersRepository = new InMemoryBannersRepository();
    sut = new BannerDeleteUseCase(bannersRepository);
  });

  it("should be able to delete a banner", async () => {
    const banner = await bannersRepository.create({
      media: { connect: { id: "media-id" } },
      link: "https://example.com",
    });

    await sut.execute({ id: banner.id });

    const deletedBanner = await bannersRepository.findById(banner.id);

    expect(deletedBanner).toBeNull();
  });

  it("should not be able to delete a non-existent banner", async () => {
    await expect(() =>
      sut.execute({ id: "non-existent-banner-id" }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });
});
