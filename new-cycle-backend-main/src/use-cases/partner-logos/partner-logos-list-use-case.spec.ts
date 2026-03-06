import { describe, it, expect, beforeEach } from "vitest";
import { PartnerLogoListUseCase } from "./partner-logos-list-use-case.ts";
import { InMemoryPartnerLogosRepository } from "@/repositories/in-memory/in-memory-partner-logos-repository.ts";

let partnerLogosRepository: InMemoryPartnerLogosRepository;
let sut: PartnerLogoListUseCase;

describe("Partner Logo List Use Case", () => {
  beforeEach(() => {
    partnerLogosRepository = new InMemoryPartnerLogosRepository();
    sut = new PartnerLogoListUseCase(partnerLogosRepository);
  });

  it("should be able to list partner logos", async () => {
    await partnerLogosRepository.create({
      name: "Logo 1",
      media: { connect: { id: "media-id-1" } },
      link: "https://example.com/1",
    });

    await partnerLogosRepository.create({
      name: "Logo 2",
      media: { connect: { id: "media-id-2" } },
      link: "https://example.com/2",
    });

    const { partnerLogos, total } = await sut.execute();

    expect(partnerLogos).toHaveLength(2);
    expect(total).toBe(2);
  });

  it("should be able to list partner logos with pagination", async () => {
    for (let i = 1; i <= 15; i++) {
      await partnerLogosRepository.create({
        name: `Logo ${i}`,
        media: { connect: { id: `media-id-${i}` } },
        link: `https://example.com/${i}`,
      });
    }

    const { partnerLogos, total } = await sut.execute(
      undefined,
      undefined,
      10,
      0,
    );

    expect(partnerLogos).toHaveLength(10);
    expect(total).toBe(15);
  });

  it("should be able to list partner logos ordered by createdAt desc", async () => {
    const partnerLogo1 = await partnerLogosRepository.create({
      name: "Logo 1",
      media: { connect: { id: "media-id-1" } },
      link: "https://example.com/1",
    });

    await new Promise((resolve) => setTimeout(resolve, 10));

    const partnerLogo2 = await partnerLogosRepository.create({
      name: "Logo 2",
      media: { connect: { id: "media-id-2" } },
      link: "https://example.com/2",
    });

    const { partnerLogos } = await sut.execute(
      undefined,
      { createdAt: "desc" },
      10,
      0,
    );

    expect(partnerLogos[0].id).toBe(partnerLogo2.id);
    expect(partnerLogos[1].id).toBe(partnerLogo1.id);
  });
});
