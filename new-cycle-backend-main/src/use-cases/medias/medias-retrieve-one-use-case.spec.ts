import { InMemoryMediasRepository } from "@/repositories/in-memory/in-memory-medias-repository.ts";
import { describe, expect, it } from "vitest";
import { MediaRetrieveOneUseCase } from "./medias-retrieve-one-use-case.ts";
import { generateMediaKey, generateMediaUrl } from "@/utils/media-helpers.ts";
import { env } from "@/config/env.ts";
import { ResourceNotFoundError } from "../errors/resource-not-found-error.ts";

describe("Media Retrieve One Use Case", () => {
  const mediaRepository = new InMemoryMediasRepository();
  const sut = new MediaRetrieveOneUseCase(mediaRepository);

  it("Should be able to retrieve a media", async () => {
    const filename = "Example Media";

    const key = generateMediaKey(filename);
    const url = generateMediaUrl(filename);

    const media = await mediaRepository.create({
      bucket: env.SPACES_BUCKET,
      filename,
      key,
      url,
      mimeType: "image/png",
    });

    const retrivedMedia = await sut.execute(media.id);

    expect(retrivedMedia).toEqual(media);
  });

  it("Should not be able to retrieve a media that does not exists", async () => {
    await expect(sut.execute("incorret-id")).rejects.toBeInstanceOf(
      ResourceNotFoundError,
    );
  });
});
