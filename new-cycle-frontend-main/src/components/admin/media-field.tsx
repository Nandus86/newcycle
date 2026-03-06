"use client";

import * as React from "react";
import Image from "next/image";
import { Trash2, Upload, Edit2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MediaSelector } from "@/components/admin/media-selector";
import { MediaEditDialog } from "@/components/admin/media-edit-dialog";
import { DeleteMediaConfirmation } from "@/components/admin/delete-media-confirmation";
import { VideoPlayer } from "@/components/shared/video-player";
import type { Media, MediaLike } from "@/types/media";
import type { MediaType } from "@/types/common";
import { Badge } from "../ui/badge";
import {
  formatFileSize,
  getMediaType,
  getMediaTypeIcon,
  getMediaTypeName,
} from "@/lib/media/utils";
import { cn } from "@/lib/utils";

interface MediaFieldProps
  extends Omit<React.ComponentProps<"div">, "onChange"> {
  media?: MediaLike | null;
  onMediaChange: (media: Media) => void;
  onMediaRemove: () => void;
  accept?: string;
  acceptedTypes?: MediaType[];
  label: string;
  description?: string;
  disabled?: boolean;
}

export function MediaField({
  media,
  onMediaChange,
  onMediaRemove,
  accept,
  acceptedTypes,
  label,
  description,
  disabled = false,
  className,
  ...props
}: MediaFieldProps) {
  const [selectorOpen, setSelectorOpen] = React.useState(false);
  const [editDialogOpen, setEditDialogOpen] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [currentMedia, setCurrentMedia] = React.useState<MediaLike | null>(
    null,
  );

  const mediaType = getMediaType(media);
  const isVideo = mediaType === "VIDEO";
  const isImage = mediaType === "IMAGE";
  const isAudio = mediaType === "AUDIO";
  const isDocument = mediaType === "DOCUMENT";
  const MediaIcon = getMediaTypeIcon(mediaType);

  // Detect validation error from aria-invalid attribute
  const isInvalid =
    props["aria-invalid"] === "true" || props["aria-invalid"] === true;

  const handleSelect = (medias: Media[]) => {
    if (medias.length > 0) {
      onMediaChange(medias[0]);
    }
  };

  const handleEditSuccess = (updatedMedia: Media) => {
    onMediaChange(updatedMedia);
    setCurrentMedia(null);
    setEditDialogOpen(false);
  };

  const handleEditDialogClose = (open: boolean) => {
    setEditDialogOpen(open);
    if (!open) {
      setCurrentMedia(null);
    }
  };

  const handleEditExistingMedia = () => {
    if (media) {
      setCurrentMedia(media);
      setEditDialogOpen(true);
    }
  };

  const handleDeleteClick = () => {
    if (media) {
      setCurrentMedia(media);
      setDeleteDialogOpen(true);
    }
  };

  const handleDeleteSuccess = () => {
    onMediaRemove();
    setDeleteDialogOpen(false);
    setCurrentMedia(null);
  };

  return (
    <div className={cn("space-y-3", className)} {...props}>
      <div>
        <label className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
          {label}
        </label>
        {description && (
          <p className="text-muted-foreground mt-1.5 text-sm">{description}</p>
        )}
      </div>

      {media ? (
        <div
          className={cn(
            "group relative max-w-[600px] overflow-hidden rounded-lg border-2 border-zinc-200 bg-white shadow-sm transition-all hover:border-sky-300",
            isInvalid && "border-destructive ring-destructive/20 ring-[3px]",
          )}
        >
          {/* Preview da mídia */}
          <div className="relative">
            {/* Imagem */}
            {isImage && (
              <div className="relative aspect-video w-full overflow-hidden bg-zinc-100">
                <Image
                  src={media.url}
                  alt={media.altText || media.filename}
                  fill
                  className="object-cover"
                />
              </div>
            )}

            {/* Vídeo */}
            {isVideo && (
              <div className="aspect-video w-full overflow-hidden bg-zinc-900">
                <VideoPlayer src={media.url} className="h-full w-full" />
              </div>
            )}

            {/* Documento ou Áudio */}
            {(isDocument || isAudio) && (
              <div className="flex aspect-video w-full items-center justify-center bg-gradient-to-br from-zinc-50 to-zinc-100">
                <div className="text-center">
                  <div className="mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-xl bg-white shadow ring-1 ring-zinc-200">
                    <MediaIcon className="h-8 w-8 text-sky-600" />
                  </div>
                  <p className="text-xs font-medium text-zinc-900">
                    {getMediaTypeName(mediaType)}
                  </p>
                </div>
              </div>
            )}

            {/* Badge e ações no topo */}
            <div className="absolute top-2 right-2 left-2 flex items-center justify-between gap-2">
              <Badge>
                <MediaIcon />
                <span className="capitalize">
                  {getMediaTypeName(mediaType)}
                </span>
              </Badge>
              {/* Botões de ação */}
              <div className="flex gap-1">
                <Button
                  type="button"
                  size="icon"
                  variant="secondary"
                  onClick={handleEditExistingMedia}
                  disabled={disabled}
                  className="h-7 w-7 shadow-lg"
                  title="Editar mídia"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="secondary"
                  onClick={onMediaRemove}
                  disabled={disabled}
                  className="h-7 w-7 shadow-lg"
                  title="Remover mídia"
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="destructive"
                  onClick={handleDeleteClick}
                  disabled={disabled}
                  className="h-7 w-7 shadow-lg"
                  title="Deletar permanentemente"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>

          {/* Informações abaixo do preview */}
          <div className="border-t border-zinc-100 bg-zinc-50/50 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-zinc-900">
                  {media.title || media.filename}
                </p>
                {media.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-600">
                    {media.description}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1 text-xs text-zinc-500">
                {media.size && (
                  <span className="font-medium">
                    {formatFileSize(media.size)}
                  </span>
                )}
                {isImage && media.width && media.height && (
                  <span className="text-[10px]">
                    {media.width} × {media.height}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setSelectorOpen(true)}
          disabled={disabled}
          className={cn(
            "group relative flex w-full max-w-[600px] cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-zinc-300 bg-zinc-50/50 px-6 py-8 text-center transition-all hover:border-sky-600 hover:bg-sky-50/50 focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:outline-none",
            isInvalid &&
              "border-destructive bg-destructive/5 ring-destructive/20 ring-[3px]",
            disabled && "cursor-not-allowed opacity-50",
          )}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100 transition-colors group-hover:bg-sky-100">
            <Upload className="h-8 w-8 text-zinc-400 transition-colors group-hover:text-sky-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900">
              Selecionar Mídia
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Clique para escolher da biblioteca ou fazer upload
            </p>
          </div>
        </button>
      )}

      {/* Dialogs */}
      <MediaSelector
        open={selectorOpen}
        onOpenChange={setSelectorOpen}
        onSelect={handleSelect}
        mode="single"
        accept={accept}
        acceptedTypes={acceptedTypes}
      />

      <MediaEditDialog
        media={currentMedia as Media | null}
        open={editDialogOpen}
        onOpenChange={handleEditDialogClose}
        onSuccess={handleEditSuccess}
      />

      <DeleteMediaConfirmation
        media={currentMedia}
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onSuccess={handleDeleteSuccess}
      />
    </div>
  );
}
