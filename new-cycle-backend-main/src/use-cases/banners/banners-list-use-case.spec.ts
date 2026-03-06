import { describe, it, expect, beforeEach } from "vitest";
import { BannerListUseCase } from "./banners-list-use-case.ts";
import { InMemoryBannersRepository } from "@/repositories/in-memory/in-memory-banners-repository.ts";

let bannersRepository: InMemoryBannersRepository;
let sut: BannerListUseCase;

describe("Banner List Use Case", () => {
  beforeEach(() => {
    bannersRepository = new InMemoryBannersRepository();
    sut = new BannerListUseCase(bannersRepository);
  });

  it("should be able to list banners", async () => {
    await bannersRepository.create({
      media: { connect: { id: "media-id-1" } },
      link: "https://example.com/1",
    });

    await bannersRepository.create({
      media: { connect: { id: "media-id-2" } },
      link: "https://example.com/2",
    });

    const { banners, total } = await sut.execute();

    expect(banners).toHaveLength(2);
    expect(total).toBe(2);
  });

  it("should be able to list banners with pagination", async () => {
    for (let i = 1; i <= 15; i++) {
      await bannersRepository.create({
        media: { connect: { id: `media-id-${i}` } },
        link: `https://example.com/${i}`,
      });
    }

    const { banners, total } = await sut.execute(undefined, undefined, 10, 0);

    expect(banners).toHaveLength(10);
    expect(total).toBe(15);
  });

  it("should be able to list banners ordered by createdAt desc", async () => {
    const banner1 = await bannersRepository.create({
      media: { connect: { id: "media-id-1" } },
      link: "https://example.com/1",
    });

    // Aguarda um pouco para garantir que as datas sejam diferentes
    await new Promise((resolve) => setTimeout(resolve, 10));

    const banner2 = await bannersRepository.create({
      media: { connect: { id: "media-id-2" } },
      link: "https://example.com/2",
    });

    const { banners } = await sut.execute(
      undefined,
      { createdAt: "desc" },
      10,
      0,
    );

    expect(banners[0].id).toBe(banner2.id);
    expect(banners[1].id).toBe(banner1.id);
  });
});
