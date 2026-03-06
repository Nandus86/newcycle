import type { MediaStatus, MediaType, PaginationMetadata } from "./common";

export interface Media {
  id: string;
  bucket: string;
  key: string;
  url: string;
  status: MediaStatus;
  etag: string | null;
  isPublic: boolean;
  mimeType: string;
  filename: string;
  size: string | null;
  width: number | null;
  height: number | null;
  type: MediaType;
  title: string | null;
  description: string | null;
  altText: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MediaIncludes {
  id: string;
  url: string;
  mimeType: string;
  filename: string;
  size: string | null;
  width: number | null;
  height: number | null;
  title: string | null;
  description: string | null;
  altText: string | null;
}

export interface MediasListResponse {
  medias: Media[];
  pagination: PaginationMetadata;
}

export interface MediaDetailResponse {
  media: Media;
}

export interface MediaInitResponse {
  id: string;
  key: string;
  url: string;
  headers: Record<string, string>;
}

// Mapeamento de MediaType para MIME types aceitos
export const MEDIA_TYPE_MIME_MAP: Record<MediaType, string[]> = {
  IMAGE: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/svg+xml",
  ],
  VIDEO: ["video/mp4", "video/webm", "video/quicktime"],
  AUDIO: ["audio/mpeg", "audio/wav", "audio/ogg"],
  DOCUMENT: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ],
  OTHER: [],
};

// Todos os MIME types permitidos (derivado do mapeamento acima)
export const ALLOWED_MIME_TYPES = Object.values(MEDIA_TYPE_MIME_MAP).flat();

export const MAX_FILE_SIZE = 100 * 1024 * 1024;

export const MAX_POLLING_ATTEMPTS = 10;

export const POLLING_INTERVAL = 1000;

// Tipo auxiliar para objetos que podem ser Media ou MediaIncludes
export type MediaLike = Media | MediaIncludes;
