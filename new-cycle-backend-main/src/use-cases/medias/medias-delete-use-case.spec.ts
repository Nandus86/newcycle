import { describe, it, expect, beforeEach } from "vitest";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";
import { InMemoryMediasRepository } from "@/repositories/in-memory/in-memory-medias-repository.ts";
import { MediaDeleteUseCase } from "./medias-delete-use-case.ts";

describe("Product Categories Delete Use Case", () => {
  let mediaRepository: InMemoryMediasRepository;
  let sut: MediaDeleteUseCase;

  beforeEach(() => {
    mediaRepository = new InMemoryMediasRepository();
    sut = new MediaDeleteUseCase(mediaRepository);
  });

  it("should not be able to delete a product category that does not exist", async () => {
    await expect(sut.execute("non-existing-id")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});
