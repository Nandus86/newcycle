import { InMemoryPartnerLogosRepository } from "@/repositories/in-memory/in-memory-partner-logos-repository.ts";
import { PartnerLogoRetrieveOneUseCase } from "./partner-logos-retrieve-one-use-case.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { describe, it, expect, beforeEach } from "vitest";

let partnerLogosRepository: InMemoryPartnerLogosRepository;
let sut: PartnerLogoRetrieveOneUseCase;

describe("Partner Logo Retrieve One Use Case", () => {
  beforeEach(() => {
    partnerLogosRepository = new InMemoryPartnerLogosRepository();
    sut = new PartnerLogoRetrieveOneUseCase(partnerLogosRepository);
  });

  it("should return the partner logo when it exists", async () => {
    const partnerLogo = await partnerLogosRepository.create({
      name: "Logo",
      media: { connect: { id: "media-id" } },
      link: "https://example.com/logo",
    });

    const foundPartnerLogo = await sut.execute(partnerLogo.id);

    expect(foundPartnerLogo).toEqual(partnerLogo);
  });

  it("should throw ResourceNotFoundError when partner logo does not exist", async () => {
    await expect(() => sut.execute("non-existent")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});
