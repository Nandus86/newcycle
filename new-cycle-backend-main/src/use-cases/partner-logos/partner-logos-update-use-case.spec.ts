import { describe, it, expect, beforeEach } from "vitest";
import { PartnerLogoUpdateUseCase } from "./partner-logos-update-use-case.ts";
import { InMemoryPartnerLogosRepository } from "@/repositories/in-memory/in-memory-partner-logos-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";

let partnerLogosRepository: InMemoryPartnerLogosRepository;
let sut: PartnerLogoUpdateUseCase;

describe("Partner Logo Update Use Case", () => {
  beforeEach(() => {
    partnerLogosRepository = new InMemoryPartnerLogosRepository();
    sut = new PartnerLogoUpdateUseCase(partnerLogosRepository);
  });

  it("should be able to update a partner logo link", async () => {
    const partnerLogo = await partnerLogosRepository.create({
      name: "Logo",
      media: { connect: { id: "media-id" } },
      link: "https://example.com",
    });

    const updatedPartnerLogo = await sut.execute({
      id: partnerLogo.id,
      link: "https://newexample.com",
    });

    expect(updatedPartnerLogo.link).toBe("https://newexample.com");
  });

  it("should be able to remove a partner logo link", async () => {
    const partnerLogo = await partnerLogosRepository.create({
      name: "Logo",
      media: { connect: { id: "media-id" } },
      link: "https://example.com",
    });

    const updatedPartnerLogo = await sut.execute({
      id: partnerLogo.id,
      link: null,
    });

    expect(updatedPartnerLogo.link).toBeNull();
  });

  it("should not be able to update a non-existent partner logo", async () => {
    await expect(() =>
      sut.execute({
        id: "non-existent-partner-logo-id",
        link: "https://example.com",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });
});
