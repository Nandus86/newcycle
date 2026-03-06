"use client";

import Image from "next/image";
import { Check, Film } from "lucide-react";
import type { Media } from "@/types/media";
import {
  formatFileSize,
  getMediaTypeIcon,
  getMediaTypeName,
} from "@/lib/media/utils";
import { cn } from "@/lib/utils";

interface MediaCardProps {
  media: Media;
  selected: boolean;
  onSelect: (media: Media, selected: boolean) => void;
  mode?: "single" | "multiple";
}

export function MediaCard({
  media,
  selected,
  onSelect,
  mode = "single",
}: MediaCardProps) {
  const MediaIcon = getMediaTypeIcon(media.type);
  const isImage = media.type === "IMAGE";
  const isVideo = media.type === "VIDEO";

  const handleClick = () => {
    onSelect(media, !selected);
  };

  return (
    <div className="flex flex-col gap-2">
      {/* Card de preview */}
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          "group relative aspect-square cursor-pointer overflow-hidden rounded-lg border-2 bg-white transition-all hover:shadow-md",
          selected ? "border-sky-600" : "border-zinc-200 hover:border-sky-600",
        )}
      >
        {/* Preview da imagem/ícone */}
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-50 hover:bg-zinc-100">
          {isImage && media.url ? (
            <Image
              src={media.url}
              alt={media.altText || media.filename}
              fill
              className="object-cover"
            />
          ) : (
            <MediaIcon className="h-12 w-12 text-zinc-300" />
          )}
        </div>

        {/* Badge de tipo */}
        <div className="absolute top-2 left-2">
          {isVideo ? (
            <div className="flex items-center gap-1 rounded-md bg-sky-600 px-2 py-1 text-[10px] font-semibold text-white uppercase shadow-sm">
              <Film className="h-3 w-3" />
              Vídeo
            </div>
          ) : (
            <div className="rounded-md bg-zinc-800 px-2 py-1 text-[10px] font-semibold text-white uppercase shadow-sm">
              {getMediaTypeName(media.type)}
            </div>
          )}
        </div>

        {/* Indicador de seleção */}
        <div className="absolute top-2 right-2">
          {mode === "multiple" ? (
            <div
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-md border-2 bg-white shadow-sm transition-all",
                selected
                  ? "border-sky-500 bg-sky-400"
                  : "border-white/80 group-hover:border-sky-300",
              )}
            >
              {selected && <Check className="h-3.5 w-3.5 text-white" />}
            </div>
          ) : (
            <div
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full border-2 bg-white shadow-sm transition-all",
                selected
                  ? "border-sky-600"
                  : "border-white/80 group-hover:border-sky-600",
              )}
            >
              {selected && <div className="h-3 w-3 rounded-full bg-sky-500" />}
            </div>
          )}
        </div>

        {/* Overlay escuro no hover */}
        <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/5" />
      </button>

      {/* Informações abaixo do card */}
      <div className="flex flex-col gap-0.5 px-1">
        <p
          className="truncate text-xs font-medium text-zinc-900"
          title={media.title || media.filename}
        >
          {media.title || media.filename}
        </p>
        <div className="flex items-center gap-1.5 text-[10px] text-zinc-500">
          {media.size && <span>{formatFileSize(media.size)}</span>}
          {isImage && media.width && media.height && (
            <>
              <span>•</span>
              <span>
                {media.width}×{media.height}
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
