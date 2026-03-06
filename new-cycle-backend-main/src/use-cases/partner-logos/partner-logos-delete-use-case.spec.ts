import { PartnerLogoDeleteUseCase } from "./partner-logos-delete-use-case.ts";
import { InMemoryPartnerLogosRepository } from "@/repositories/in-memory/in-memory-partner-logos-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { describe, it, expect, beforeEach } from "vitest";

let partnerLogosRepository: InMemoryPartnerLogosRepository;
let sut: PartnerLogoDeleteUseCase;

describe("Partner Logo Delete Use Case", () => {
  beforeEach(() => {
    partnerLogosRepository = new InMemoryPartnerLogosRepository();
    sut = new PartnerLogoDeleteUseCase(partnerLogosRepository);
  });

  it("should be able to delete a partner logo", async () => {
    const partnerLogo = await partnerLogosRepository.create({
      name: "Logo",
      media: { connect: { id: "media-id" } },
      link: "https://example.com",
    });

    await sut.execute({ id: partnerLogo.id });

    const deletedPartnerLogo = await partnerLogosRepository.findById(
      partnerLogo.id,
    );

    expect(deletedPartnerLogo).toBeNull();
  });

  it("should not be able to delete a non-existent partner logo", async () => {
    await expect(() =>
      sut.execute({ id: "non-existent-partner-logo-id" }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });
});
