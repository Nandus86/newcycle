import { describe, it, expect, beforeEach } from "vitest";
import { PartnerLogoRegisterUseCase } from "./partner-logos-register-use-case.ts";
import { InMemoryPartnerLogosRepository } from "@/repositories/in-memory/in-memory-partner-logos-repository.ts";
import { InMemoryMediasRepository } from "@/repositories/in-memory/in-memory-medias-repository.ts";
import { ResourceNotFoundError } from "@/use-cases/errors/resource-not-found-error.ts";
import { MediaStatus, MediaType } from "@prisma/client";

let partnerLogosRepository: InMemoryPartnerLogosRepository;
let mediasRepository: InMemoryMediasRepository;
let sut: PartnerLogoRegisterUseCase;

describe("Partner Logo Register Use Case", () => {
  beforeEach(() => {
    partnerLogosRepository = new InMemoryPartnerLogosRepository();
    mediasRepository = new InMemoryMediasRepository();
    sut = new PartnerLogoRegisterUseCase(
      partnerLogosRepository,
      mediasRepository,
    );
  });

  it("should be able to register a partner logo", async () => {
    const media = await mediasRepository.create({
      bucket: "test-bucket",
      key: "test-key",
      url: "https://example.com/image.jpg",
      status: MediaStatus.UPLOADED,
      mimeType: "image/jpeg",
      filename: "image.jpg",
      type: MediaType.IMAGE,
    });

    const partnerLogo = await sut.execute({
      name: "My Partner",
      mediaId: media.id,
      link: "https://example.com",
    });

    expect(partnerLogo.id).toEqual(expect.any(String));
    expect(partnerLogo.name).toBe("My Partner");
    expect(partnerLogo.mediaId).toBe(media.id);
    expect(partnerLogo.link).toBe("https://example.com");
  });

  it("should be able to register a partner logo without link", async () => {
    const media = await mediasRepository.create({
      bucket: "test-bucket",
      key: "test-key",
      url: "https://example.com/image.jpg",
      status: MediaStatus.UPLOADED,
      mimeType: "image/jpeg",
      filename: "image.jpg",
      type: MediaType.IMAGE,
    });

    const partnerLogo = await sut.execute({
      name: "My Partner 2",
      mediaId: media.id,
    });

    expect(partnerLogo.id).toEqual(expect.any(String));
    expect(partnerLogo.name).toBe("My Partner 2");
    expect(partnerLogo.mediaId).toBe(media.id);
    expect(partnerLogo.link).toBeNull();
  });

  it("should not be able to register a partner logo with non-existent media", async () => {
    await expect(() =>
      sut.execute({
        name: "Broken",
        mediaId: "non-existent-media-id",
        link: "https://example.com",
      }),
    ).rejects.toBeInstanceOf(ResourceNotFoundError);
  });
});
