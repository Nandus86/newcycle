"use client";

import * as React from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  File,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { formatFileSize } from "@/lib/media/utils";
import { useMediaUpload } from "@/hooks/use-media-upload";
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE, type Media } from "@/types/media";

interface MediaUploaderProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: (medias: Media[]) => void;
  onError?: (error: string) => void;
  multiple?: boolean;
  accept?: string;
}

export function MediaUploader({
  open,
  onOpenChange,
  onSuccess,
  onError,
  multiple = false,
  accept,
}: MediaUploaderProps) {
  const { uploadFiles, uploading, uploadingFiles, progress } = useMediaUpload();

  const [selectedFiles, setSelectedFiles] = React.useState<File[]>([]);

  const onDrop = React.useCallback(
    (acceptedFiles: File[]) => {
      if (!multiple && acceptedFiles.length > 0) {
        setSelectedFiles([acceptedFiles[0]]);
      } else {
        setSelectedFiles(acceptedFiles);
      }
    },
    [multiple],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: accept
      ? accept.split(",").reduce(
          (acc, type) => {
            acc[type.trim()] = [];
            return acc;
          },
          {} as Record<string, string[]>,
        )
      : ALLOWED_MIME_TYPES.reduce(
          (acc, type) => {
            acc[type] = [];
            return acc;
          },
          {} as Record<string, string[]>,
        ),
    maxSize: MAX_FILE_SIZE,
    multiple,
    disabled: uploading,
  });

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;

    try {
      const medias = await uploadFiles(selectedFiles);

      if (medias.length > 0) {
        onSuccess?.(medias);
        setSelectedFiles([]);
        onOpenChange(false);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Erro ao fazer upload";
      onError?.(errorMessage);
    }
  };

  const handleClose = () => {
    if (!uploading) {
      setSelectedFiles([]);
      onOpenChange(false);
    }
  };

  const isSingleMode = !multiple;
  const selectedFile = isSingleMode ? selectedFiles[0] : null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Upload de Mídia</DialogTitle>
          <DialogDescription>
            {isSingleMode
              ? "Selecione um arquivo para fazer upload"
              : "Selecione arquivos para fazer upload"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Área de Drop */}
          {!uploading && selectedFiles.length === 0 && (
            <div
              {...getRootProps()}
              className={cn(
                "cursor-pointer rounded-lg border-2 border-dashed transition-colors",
                isSingleMode ? "p-8" : "p-12",
                isDragActive
                  ? "border-blue-500 bg-blue-50"
                  : "border-zinc-300 hover:border-zinc-400 hover:bg-zinc-50",
              )}
            >
              <input {...getInputProps()} />
              <div className="flex flex-col items-center justify-center text-center">
                <Upload
                  className={cn(
                    "mb-3 text-zinc-400",
                    isSingleMode ? "h-10 w-10" : "h-12 w-12",
                  )}
                />
                {isDragActive ? (
                  <p className="text-sm font-medium text-blue-600">
                    Solte {isSingleMode ? "o arquivo" : "os arquivos"} aqui...
                  </p>
                ) : (
                  <>
                    <p className="mb-2 text-sm font-medium text-zinc-900">
                      Arraste {isSingleMode ? "um arquivo" : "arquivos"} aqui ou
                      clique para selecionar
                    </p>
                    <p className="text-xs text-zinc-500">
                      Tamanho máximo: {formatFileSize(MAX_FILE_SIZE)}
                    </p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Arquivo selecionado - Modo único */}
          {isSingleMode && selectedFile && !uploading && (
            <div className="rounded-lg border border-zinc-200 bg-zinc-50/50 p-4">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-100">
                  <File className="h-6 w-6 text-blue-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-900">
                    {selectedFile.name}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeFile(0)}
                  className="h-8 w-8 shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Lista de arquivos selecionados - Modo múltiplo */}
          {!isSingleMode && selectedFiles.length > 0 && !uploading && (
            <ScrollArea className="h-64 rounded-md border p-4">
              <div className="space-y-2">
                {selectedFiles.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-md bg-zinc-50 p-3"
                  >
                    <div className="flex-1 truncate">
                      <p className="truncate text-sm font-medium">
                        {file.name}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {formatFileSize(file.size)}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFile(index)}
                      className="h-8 w-8 shrink-0"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}

          {/* Progresso do upload - Modo único */}
          {uploading && isSingleMode && uploadingFiles.length === 1 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Enviando arquivo...</p>
                <p className="text-sm text-zinc-500">{Math.round(progress)}%</p>
              </div>
              <Progress value={progress} className="h-2" />

              <div className="rounded-lg border border-zinc-200 bg-zinc-50/50 p-4">
                <div className="flex items-center gap-3">
                  {uploadingFiles[0].status === "success" && (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
                  )}
                  {uploadingFiles[0].status === "error" && (
                    <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
                  )}
                  {(uploadingFiles[0].status === "uploading" ||
                    uploadingFiles[0].status === "polling") && (
                    <Loader2 className="h-5 w-5 shrink-0 animate-spin text-blue-600" />
                  )}
                  {uploadingFiles[0].status === "pending" && (
                    <div className="h-5 w-5 shrink-0 rounded-full border-2 border-zinc-300" />
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {uploadingFiles[0].file.name}
                    </p>
                    {uploadingFiles[0].error && (
                      <p className="mt-0.5 text-xs text-red-600">
                        {uploadingFiles[0].error}
                      </p>
                    )}
                  </div>

                  <span className="text-xs font-medium text-zinc-500">
                    {uploadingFiles[0].progress}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Progresso do upload - Modo múltiplo */}
          {uploading && (!isSingleMode || uploadingFiles.length > 1) && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">
                  Enviando {uploadingFiles.length}{" "}
                  {uploadingFiles.length === 1 ? "arquivo" : "arquivos"}...
                </p>
                <p className="text-sm text-zinc-500">{Math.round(progress)}%</p>
              </div>
              <Progress value={progress} className="h-2" />

              <ScrollArea className="h-48 rounded-md border p-3">
                <div className="space-y-2">
                  {uploadingFiles.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 rounded-md bg-zinc-50 p-2"
                    >
                      {file.status === "success" && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-green-600" />
                      )}
                      {file.status === "error" && (
                        <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />
                      )}
                      {(file.status === "uploading" ||
                        file.status === "polling") && (
                        <Loader2 className="h-5 w-5 shrink-0 animate-spin text-blue-600" />
                      )}
                      {file.status === "pending" && (
                        <div className="h-5 w-5 shrink-0 rounded-full border-2 border-zinc-300" />
                      )}

                      <div className="flex-1 truncate">
                        <p className="truncate text-sm">{file.file.name}</p>
                        {file.error && (
                          <p className="text-xs text-red-600">{file.error}</p>
                        )}
                      </div>

                      <span className="text-xs text-zinc-500">
                        {file.progress}%
                      </span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          {/* Ações */}
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={uploading}
            >
              Cancelar
            </Button>
            {selectedFiles.length > 0 && !uploading && (
              <Button onClick={handleUpload}>
                {isSingleMode ? "Enviar arquivo" : "Enviar arquivos"}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
