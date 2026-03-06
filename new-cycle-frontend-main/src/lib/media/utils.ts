import type { MediaType } from "@/types/common";
import { MEDIA_TYPE_MIME_MAP } from "@/types/media";
import {
  FileQuestion,
  ImageIcon,
  Film,
  FileText,
  Music,
  File,
  type LucideIcon,
} from "lucide-react";

export interface MediaDimensions {
  width: number;
  height: number;
}

async function extractImageDimensions(file: File): Promise<MediaDimensions> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Erro ao carregar imagem"));
    };

    img.src = objectUrl;
  });
}

async function extractVideoDimensions(file: File): Promise<MediaDimensions> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    const objectUrl = URL.createObjectURL(file);

    video.onloadedmetadata = () => {
      URL.revokeObjectURL(objectUrl);
      resolve({
        width: video.videoWidth,
        height: video.videoHeight,
      });
    };

    video.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Erro ao carregar vídeo"));
    };

    video.src = objectUrl;
    // Força o carregamento dos metadados
    video.load();
  });
}

export async function extractMediaDimensions(
  file: File,
): Promise<MediaDimensions | null> {
  try {
    const mimeType = file.type.toLowerCase();

    // Imagens
    if (mimeType.startsWith("image/")) {
      return await extractImageDimensions(file);
    }

    // Vídeos
    if (mimeType.startsWith("video/")) {
      return await extractVideoDimensions(file);
    }

    // Outros tipos (documentos, áudio, etc) não têm dimensões
    return null;
  } catch (error) {
    // Em caso de erro, retorna null ao invés de falhar o upload
    console.warn("Erro ao extrair dimensões do arquivo:", error);
    return null;
  }
}

export function formatFileSize(bytes: number | string | null): string {
  if (!bytes || bytes === "0") return "0 B";

  const numBytes = typeof bytes === "string" ? parseInt(bytes, 10) : bytes;

  if (isNaN(numBytes)) return "0 B";

  const units = ["B", "KB", "MB", "GB", "TB"];
  const k = 1024;
  const i = Math.floor(Math.log(numBytes) / Math.log(k));

  return `${(numBytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

export function getMediaTypeIcon(mediaType: MediaType): LucideIcon {
  const iconMap: Record<MediaType, LucideIcon> = {
    IMAGE: ImageIcon,
    VIDEO: Film,
    AUDIO: Music,
    DOCUMENT: FileText,
    OTHER: File,
  };

  return iconMap[mediaType] || FileQuestion;
}

export function getMediaTypeName(type: string) {
  const types: Record<string, string> = {
    IMAGE: "Imagem",
    VIDEO: "Vídeo",
    AUDIO: "Áudio",
    DOCUMENT: "Documento",
    OTHER: "Outro",
  };
  return types[type] || type;
}

export function isImageType(mimeType: string): boolean {
  return mimeType.startsWith("image/");
}

export function isVideoType(mimeType: string): boolean {
  return mimeType.startsWith("video/");
}

export function isAudioType(mimeType: string): boolean {
  return mimeType.startsWith("audio/");
}

export function isDocumentType(mimeType: string): boolean {
  return mimeType.startsWith("application/");
}

export function getMediaTypeFromMime(mimeType: string | undefined): MediaType {
  if (!mimeType) return "OTHER";
  if (isImageType(mimeType)) return "IMAGE";
  if (isVideoType(mimeType)) return "VIDEO";
  if (isAudioType(mimeType)) return "AUDIO";
  if (isDocumentType(mimeType)) return "DOCUMENT";
  return "OTHER";
}

export function getMediaType(
  media:
    | { type: MediaType; mimeType?: string }
    | { type?: MediaType; mimeType: string }
    | null
    | undefined,
): MediaType {
  if (!media) return "OTHER";
  if ("type" in media && media.type) return media.type;
  return getMediaTypeFromMime(media.mimeType);
}

export function getMimeTypesForMediaTypes(types: MediaType[]): string[] {
  if (types.length === 0) return [];
  return types.flatMap((type) => MEDIA_TYPE_MIME_MAP[type] || []);
}
