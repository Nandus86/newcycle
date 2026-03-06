import { describe, it, expect, beforeEach } from "vitest";
import { BannerUpdateUseCase } from "./banners-update-use-case.ts";
import { InMemoryBannersRepository } from "@/repositories/in-memory/in-memory-banners-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

let bannersRepository: InMemoryBannersRepository;
let sut: BannerUpdateUseCase;

describe("Banner Update Use Case", () => {
  beforeEach(() => {
    bannersRepository = new InMemoryBannersRepository();
    sut = new BannerUpdateUseCase(bannersRepository);
  });

  it("should be able to update a banner link", async () => {
    const banner = await bannersRepository.create({
      media: { connect: { id: "media-id" } },
      link: "https://example.com",
    });

    const updatedBanner = await sut.execute({
      id: banner.id,
      link: "https://newexample.com",
    });

    expect(updatedBanner.link).toBe("https://newexample.com");
  });

  it("should be able to remove a banner link", async () => {
    const banner = await bannersRepository.create({
      media: { connect: { id: "media-id" } },
      link: "https://example.com",
    });

    const updatedBanner = await sut.execute({
      id: banner.id,
      link: null,
    });

    expect(updatedBanner.link).toBeNull();
  });

  it("should not be able to update a non-existent banner", async () => {
    await expect(() =>
      sut.execute({
        id: "non-existent-banner-id",
        link: "https://example.com",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });
});
