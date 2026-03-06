import { InMemoryMediasRepository } from "@/repositories/in-memory/in-memory-medias-repository.ts";
import { describe, expect, it, beforeEach } from "vitest";
import { generateMediaKey } from "@/utils/media-helpers.ts";
import { MediaInitUseCase } from "./medias-init-use-case.ts";

describe("Media Init Use Case", () => {
  let mediaRepository: InMemoryMediasRepository;
  let sut: MediaInitUseCase;

  beforeEach(() => {
    mediaRepository = new InMemoryMediasRepository();
    sut = new MediaInitUseCase(mediaRepository);
  });

  it("should initialize a media upload successfully", async () => {
    const filename = "example.png";
    const mimeType = "image/png";
    const key = generateMediaKey(filename);

    const result = await sut.execute({
      key,
      filename,
      mimeType,
    });

    expect(result).toEqual(
      expect.objectContaining({
        id: expect.any(String),
        key,
        url: expect.any(String),
        headers: expect.any(Object),
      }),
    );

    const storedMedia = await mediaRepository.findByKey(key);
    expect(storedMedia).toBeDefined();
    expect(storedMedia?.filename).toBe(filename);
    expect(storedMedia?.mimeType).toBe(mimeType);
  });

  it("should generate unique IDs for different media uploads", async () => {
    const filename1 = "example1.png";
    const filename2 = "example2.jpg";
    const key1 = generateMediaKey(filename1);
    const key2 = generateMediaKey(filename2);

    const result1 = await sut.execute({
      key: key1,
      filename: filename1,
      mimeType: "image/png",
    });

    const result2 = await sut.execute({
      key: key2,
      filename: filename2,
      mimeType: "image/jpeg",
    });

    expect(result1.id).not.toBe(result2.id);
    expect(result1.key).toBe(key1);
    expect(result2.key).toBe(key2);
  });

  it("should generate valid upload URL", async () => {
    const filename = "test-file.png";
    const key = generateMediaKey(filename);

    const result = await sut.execute({
      key,
      filename,
      mimeType: "image/png",
    });

    expect(result.url).toMatch(/^https?:\/\/.+/);
    expect(result.url).toContain(key);
  });

  it("should include required headers for upload", async () => {
    const filename = "test-file.png";
    const key = generateMediaKey(filename);

    const result = await sut.execute({
      key,
      filename,
      mimeType: "image/png",
    });

    expect(result.headers).toBeDefined();
    expect(typeof result.headers).toBe("object");
  });

  it("should throw error when key is empty", async () => {
    await expect(
      sut.execute({
        key: "",
        filename: "test.png",
        mimeType: "image/png",
      }),
    ).rejects.toThrow();
  });

  it("should throw error when filename is empty", async () => {
    await expect(
      sut.execute({
        key: generateMediaKey("test.png"),
        filename: "",
        mimeType: "image/png",
      }),
    ).rejects.toThrow();
  });

  it("should throw error when mimeType is invalid", async () => {
    await expect(
      sut.execute({
        key: generateMediaKey("test.png"),
        filename: "test.png",
        mimeType: "",
      }),
    ).rejects.toThrow();
  });

  it("should save width and height when provided", async () => {
    const filename = "image-with-dimensions.png";
    const key = generateMediaKey(filename);
    const width = 1920;
    const height = 1080;

    const result = await sut.execute({
      key,
      filename,
      mimeType: "image/png",
      width,
      height,
    });

    const storedMedia = await mediaRepository.findById(result.id);
    expect(storedMedia).toBeDefined();
    expect(storedMedia?.width).toBe(width);
    expect(storedMedia?.height).toBe(height);
  });

  it("should work without width and height (backwards compatibility)", async () => {
    const filename = "image-no-dimensions.png";
    const key = generateMediaKey(filename);

    const result = await sut.execute({
      key,
      filename,
      mimeType: "image/png",
    });

    const storedMedia = await mediaRepository.findById(result.id);
    expect(storedMedia).toBeDefined();
    expect(storedMedia?.width).toBeNull();
    expect(storedMedia?.height).toBeNull();
  });
});
