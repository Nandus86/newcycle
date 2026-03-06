"use client";

import * as React from "react";
import Image from "next/image";
import { Trash2, Upload, Edit2, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MediaSelector } from "@/components/admin/media-selector";
import { MediaEditDialog } from "@/components/admin/media-edit-dialog";
import { DeleteMediaConfirmation } from "@/components/admin/delete-media-confirmation";
import { VideoPlayer } from "@/components/shared/video-player";
import type { Media, MediaIncludes } from "@/types/media";
import type { MediaType } from "@/types/common";
import {
  formatFileSize,
  getMediaType,
  getMediaTypeIcon,
  getMediaTypeName,
} from "@/lib/media/utils";
import { cn } from "@/lib/utils";

interface GalleryFieldProps {
  medias: (Media | MediaIncludes)[];
  onMediasChange: (medias: Media[]) => void;
  onMediaRemove: (index: number) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
  accept?: string;
  acceptedTypes?: MediaType[];
}

export function GalleryField({
  medias,
  onMediasChange,
  onMediaRemove,
  disabled = false,
  label = "Galeria de Imagens",
  description = "Adicione múltiplas imagens à galeria",
  accept,
  acceptedTypes,
}: GalleryFieldProps) {
  const [selectorOpen, setSelectorOpen] = React.useState(false);
  const [editDialogOpen, setEditDialogOpen] = React.useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [currentMedia, setCurrentMedia] = React.useState<
    Media | MediaIncludes | null
  >(null);
  const [editIndex, setEditIndex] = React.useState<number | null>(null);
  const [deleteIndex, setDeleteIndex] = React.useState<number | null>(null);

  const handleSelect = (uploadedMedias: Media[]) => {
    // Filtrar mídias que já existem na galeria para evitar duplicatas
    const existingIds = new Set(medias.map((m) => m.id));
    const newMedias = uploadedMedias.filter((m) => !existingIds.has(m.id));
    onMediasChange([...medias, ...newMedias] as Media[]);
  };

  const handleEditSuccess = (updatedMedia: Media) => {
    if (editIndex !== null) {
      const newMedias = [...medias];
      newMedias[editIndex] = updatedMedia;
      onMediasChange(newMedias as Media[]);
    }
    setCurrentMedia(null);
    setEditIndex(null);
    setEditDialogOpen(false);
  };

  const handleEditDialogClose = (open: boolean) => {
    setEditDialogOpen(open);
    if (!open) {
      setCurrentMedia(null);
      setEditIndex(null);
    }
  };

  const handleEditMedia = (index: number) => {
    setCurrentMedia(medias[index]);
    setEditIndex(index);
    setEditDialogOpen(true);
  };

  const handleDeleteClick = (index: number) => {
    setCurrentMedia(medias[index]);
    setDeleteIndex(index);
    setDeleteDialogOpen(true);
  };

  const handleDeleteSuccess = () => {
    if (deleteIndex !== null) {
      onMediaRemove(deleteIndex);
    }
    setDeleteDialogOpen(false);
    setCurrentMedia(null);
    setDeleteIndex(null);
  };

  return (
    <div className="space-y-3">
      <div>
        <label className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
          {label}
        </label>
        {description && (
          <p className="text-muted-foreground mt-1.5 text-sm">{description}</p>
        )}
      </div>

      {/* Grid de imagens */}
      {medias.length > 0 && (
        <div className="flex flex-wrap gap-4">
          {medias.map((media, index) => {
            const mediaType = getMediaType(media);
            const isVideo = mediaType === "VIDEO";
            const isImage = mediaType === "IMAGE";
            const isAudio = mediaType === "AUDIO";
            const isDocument = mediaType === "DOCUMENT";
            const MediaIcon = getMediaTypeIcon(mediaType);

            return (
              <div
                key={media.id}
                className="group relative w-[280px] overflow-hidden rounded-lg border-2 border-zinc-200 bg-white shadow-sm transition-all hover:border-sky-300"
              >
                {/* Preview da mídia */}
                <div className="relative">
                  {/* Imagem */}
                  {isImage && (
                    <div className="relative aspect-square w-full overflow-hidden bg-zinc-100">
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
                    <div className="aspect-square w-full overflow-hidden bg-zinc-900">
                      <VideoPlayer src={media.url} className="h-full w-full" />
                    </div>
                  )}

                  {/* Documento ou Áudio */}
                  {(isDocument || isAudio) && (
                    <div className="flex aspect-square w-full items-center justify-center bg-gradient-to-br from-zinc-50 to-zinc-100">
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
                  <div className="absolute inset-x-2 top-2 flex items-start justify-between gap-1">
                    <div className="flex flex-col gap-1">
                      {/* Badge com número */}
                      <Badge>#{index + 1}</Badge>
                    </div>
                    {/* Botões de ação */}
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant="secondary"
                        onClick={() => handleEditMedia(index)}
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
                        onClick={() => onMediaRemove(index)}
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
                        onClick={() => handleDeleteClick(index)}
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
            );
          })}
        </div>
      )}

      {/* Botão para adicionar imagens */}
      <button
        type="button"
        onClick={() => setSelectorOpen(true)}
        disabled={disabled}
        className={cn(
          "group relative flex w-full max-w-[600px] cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-zinc-300 bg-zinc-50/50 px-6 py-8 text-center transition-all hover:border-sky-600 hover:bg-sky-50/50 focus:ring-2 focus:ring-sky-500 focus:ring-offset-2 focus:outline-none",
          disabled && "cursor-not-allowed opacity-50",
        )}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100 transition-colors group-hover:bg-sky-100">
          {medias.length > 0 ? (
            <Plus className="h-8 w-8 text-zinc-400 transition-colors group-hover:text-sky-600" />
          ) : (
            <Upload className="h-8 w-8 text-zinc-400 transition-colors group-hover:text-sky-600" />
          )}
        </div>
        <div>
          <p className="text-sm font-semibold text-zinc-900">
            {medias.length > 0 ? "Adicionar Mais Mídias" : "Selecionar Mídias"}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {medias.length > 0
              ? `${medias.length} ${medias.length === 1 ? "mídia" : "mídias"} na galeria`
              : "Clique para escolher da biblioteca ou fazer upload"}
          </p>
        </div>
      </button>

      {/* Dialogs */}
      <MediaSelector
        open={selectorOpen}
        onOpenChange={setSelectorOpen}
        onSelect={handleSelect}
        mode="multiple"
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
