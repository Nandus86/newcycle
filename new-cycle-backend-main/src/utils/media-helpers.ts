import { randomUUID } from "node:crypto";
import { MediaType } from "@prisma/client";
import { env } from "@/config/env.ts";
import slugify from "slugify";

export const MAX_FILE_SIZE = BigInt(100 * 1024 * 1024); // 100MB
export const MIN_FILE_SIZE = BigInt(1); // 1 byte
export const MAX_FILENAME_LENGTH = 255;
export const MAX_TITLE_LENGTH = 500;
export const MAX_DESCRIPTION_LENGTH = 2000;
export const MAX_ALT_TEXT_LENGTH = 500;
export const ALLOWED_MIME_TYPES = [
  // Imagens
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  // Vídeos
  "video/mp4",
  "video/webm",
  "video/quicktime",
  // Áudios
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
  // Documentos
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

export function getMediaType(contentType: string): MediaType {
  if (contentType.startsWith("image/")) return MediaType.IMAGE;
  if (contentType.startsWith("video/")) return MediaType.VIDEO;
  if (contentType.startsWith("audio/")) return MediaType.AUDIO;
  if (contentType.includes("pdf") || contentType.includes("document"))
    return MediaType.DOCUMENT;
  return MediaType.OTHER;
}

export function generateMediaUrl(key: string): string {
  return `https://${env.SPACES_BUCKET}.${env.SPACES_CDN_ENDPOINT.replace(/\/$/, "")}/${key}`;
}

export function generateMediaKey(filename: string): string {
  const timestamp = Date.now();
  const uuid = randomUUID();
  const [name, extension] = filename.split(".");
  const filenameSlug = slugify.default(name, {
    lower: true,
    strict: true,
    trim: true,
  });
  return `uploads/${timestamp}-${uuid}-${filenameSlug}.${extension}`;
}

export function isSupportedMimeType(mimeType: string): boolean {
  return ALLOWED_MIME_TYPES.includes(
    mimeType as (typeof ALLOWED_MIME_TYPES)[number],
  );
}

export function getFileExtension(filename: string): string | undefined {
  return filename.split(".").pop()?.toLowerCase();
}

export function validateFileTypeConsistency(
  filename: string,
  mimeType: string,
): boolean {
  const extension = getFileExtension(filename);
  if (!extension) return false;

  const mimeTypeMap: Record<string, string[]> = {
    "image/jpeg": ["jpg", "jpeg"],
    "image/png": ["png"],
    "image/webp": ["webp"],
    "image/gif": ["gif"],
    "image/svg+xml": ["svg"],
    "video/mp4": ["mp4"],
    "video/webm": ["webm"],
    "video/quicktime": ["mov", "qt"],
    "audio/mpeg": ["mp3"],
    "audio/wav": ["wav"],
    "audio/ogg": ["ogg"],
    "application/pdf": ["pdf"],
    "application/msword": ["doc"],
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
      "docx",
    ],
  };

  const expectedExtensions = mimeTypeMap[mimeType];
  return expectedExtensions?.includes(extension) ?? false;
}
