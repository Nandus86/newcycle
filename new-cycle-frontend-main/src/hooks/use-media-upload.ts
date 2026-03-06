"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  initMediaUploadAction,
  getMediaUploadAction,
} from "@/app/actions/medias";
import {
  MAX_POLLING_ATTEMPTS,
  POLLING_INTERVAL,
  type Media,
} from "@/types/media";
import { extractMediaDimensions } from "@/lib/media/utils";

export interface UploadFile {
  file: File;
  id?: string;
  progress: number;
  status: "pending" | "uploading" | "polling" | "success" | "error";
  error?: string;
  media?: Media;
}

interface UseMediaUploadReturn {
  uploadFiles: (files: File[]) => Promise<Media[]>;
  uploading: boolean;
  uploadingFiles: UploadFile[];
  progress: number;
}

export function useMediaUpload(): UseMediaUploadReturn {
  const [uploading, setUploading] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState<UploadFile[]>([]);

  const sanitizeHeaders = (headers: Record<string, string>) => {
    const sanitized: Record<string, string> = {};

    const headersToIgnore = ["host", "content-length", "connection"];

    for (const [key, value] of Object.entries(headers)) {
      if (headersToIgnore.includes(key.toLowerCase())) {
        continue;
      }

      try {
        // eslint-disable-next-line no-control-regex
        const sanitizedValue = value.replace(/[^\x00-\xFF]/g, "");
        if (sanitizedValue) {
          sanitized[key] = sanitizedValue;
        }
      } catch {
        continue;
      }
    }

    return sanitized;
  };

  const pollUploadStatus = async (
    mediaId: string,
    attempts = 0,
  ): Promise<Media> => {
    if (attempts >= MAX_POLLING_ATTEMPTS) {
      throw new Error("Timeout ao verificar status do upload");
    }

    await new Promise((resolve) => setTimeout(resolve, POLLING_INTERVAL));

    const response = await getMediaUploadAction({ id: mediaId });

    if (!response.success || !response.data) {
      throw new Error(response.message || "Erro ao verificar upload");
    }

    const media = response.data;

    if (media.status === "PENDING") {
      return pollUploadStatus(mediaId, attempts + 1);
    }

    if (media.status === "ERROR") {
      throw new Error("Falha no processamento do upload");
    }

    return media;
  };

  const uploadSingleFile = async (file: File): Promise<Media> => {
    // 1. Extrai dimensões (se for imagem ou vídeo)
    const dimensions = await extractMediaDimensions(file);

    // 2. Inicializa upload (obtém pre-signed URL)
    const initResponse = await initMediaUploadAction({
      filename: file.name,
      mimeType: file.type,
      isPublic: true,
      width: dimensions?.width,
      height: dimensions?.height,
    });

    if (!initResponse.success || !initResponse.data) {
      throw new Error(initResponse.message || "Erro ao inicializar upload");
    }

    const { id, url, headers } = initResponse.data;

    // 3. Upload direto para S3
    const uploadResponse = await fetch(url, {
      method: "PUT",
      body: file,
      headers: {
        ...sanitizeHeaders(headers),
        "Content-Type": file.type,
      },
    });

    if (!uploadResponse.ok) {
      throw new Error(`Erro no upload para S3: ${uploadResponse.statusText}`);
    }

    // 4. Polling para confirmar processamento
    const media = await pollUploadStatus(id);

    return media;
  };

  /**
   * Faz upload de múltiplos arquivos
   */
  const uploadFiles = async (files: File[]): Promise<Media[]> => {
    if (files.length === 0) return [];

    setUploading(true);

    // Inicializa estado dos arquivos
    const initialFiles: UploadFile[] = files.map((file) => ({
      file,
      progress: 0,
      status: "pending",
    }));

    setUploadingFiles(initialFiles);

    const uploadedMedias: Media[] = [];

    try {
      // Upload sequencial para melhor controle de estado
      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        try {
          // Atualiza status: uploading
          setUploadingFiles((prev) =>
            prev.map((uf, idx) =>
              idx === i
                ? { ...uf, status: "uploading" as const, progress: 10 }
                : uf,
            ),
          );

          // Upload para S3
          const media = await uploadSingleFile(file);

          // Atualiza status: polling
          setUploadingFiles((prev) =>
            prev.map((uf, idx) =>
              idx === i
                ? { ...uf, status: "polling" as const, progress: 90 }
                : uf,
            ),
          );

          // Atualiza status: success
          setUploadingFiles((prev) =>
            prev.map((uf, idx) =>
              idx === i
                ? {
                    ...uf,
                    status: "success" as const,
                    progress: 100,
                    media,
                    id: media.id,
                  }
                : uf,
            ),
          );

          uploadedMedias.push(media);
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "Erro desconhecido";

          // Atualiza status: error
          setUploadingFiles((prev) =>
            prev.map((uf, idx) =>
              idx === i
                ? {
                    ...uf,
                    status: "error" as const,
                    error: errorMessage,
                  }
                : uf,
            ),
          );

          toast.error(`Erro no upload de ${file.name}: ${errorMessage}`);
        }
      }

      // Feedback final
      if (uploadedMedias.length === files.length) {
        toast.success(
          `${uploadedMedias.length} ${uploadedMedias.length === 1 ? "arquivo enviado" : "arquivos enviados"} com sucesso`,
        );
      } else if (uploadedMedias.length > 0) {
        toast.warning(
          `${uploadedMedias.length} de ${files.length} arquivos enviados`,
        );
      }

      return uploadedMedias;
    } finally {
      setUploading(false);

      // Limpa lista após 2s
      setTimeout(() => {
        setUploadingFiles([]);
      }, 2000);
    }
  };

  // Calcula progresso geral
  const progress =
    uploadingFiles.length > 0
      ? uploadingFiles.reduce((sum, uf) => sum + uf.progress, 0) /
        uploadingFiles.length
      : 0;

  return {
    uploadFiles,
    uploading,
    uploadingFiles,
    progress,
  };
}
