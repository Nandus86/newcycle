"use client";

import * as React from "react";
import Image from "next/image";
import { AlertTriangle, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { deleteMediaAction } from "@/app/actions/medias";
import { toast } from "sonner";
import type { MediaLike } from "@/types/media";
import { getMediaType, getMediaTypeIcon } from "@/lib/media/utils";

interface DeleteMediaConfirmationProps {
  media: MediaLike | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function DeleteMediaConfirmation({
  media,
  open,
  onOpenChange,
  onSuccess,
}: DeleteMediaConfirmationProps) {
  const [isDeleting, setIsDeleting] = React.useState(false);

  const handleDelete = async () => {
    if (!media) return;

    setIsDeleting(true);

    try {
      const response = await deleteMediaAction({ id: media.id });

      if (response.success) {
        toast.success("Mídia deletada permanentemente");
        onSuccess?.();
        onOpenChange(false);
      } else {
        toast.error(response.message || "Erro ao deletar mídia");
      }
    } catch (error) {
      console.error("Error deleting media:", error);
      toast.error("Erro ao deletar mídia");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClose = () => {
    if (!isDeleting) {
      onOpenChange(false);
    }
  };

  if (!media) return null;

  const mediaType = getMediaType(media);
  const isImage = mediaType === "IMAGE";
  const MediaIcon = getMediaTypeIcon(mediaType);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Deletar mídia permanentemente?</DialogTitle>
          <DialogDescription>
            Esta ação não pode ser desfeita. A mídia será removida
            permanentemente do sistema.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Preview da mídia */}
          <div className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50">
            {isImage && media.url ? (
              <div className="relative aspect-video w-full">
                <Image
                  src={media.url}
                  alt={media.altText || media.filename}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex aspect-video items-center justify-center bg-zinc-100">
                <MediaIcon className="h-16 w-16 text-zinc-400" />
              </div>
            )}
          </div>

          {/* Informações da mídia */}
          <div className="space-y-1">
            <p className="font-medium text-zinc-900">
              {media.title || media.filename}
            </p>
            <p className="text-sm text-zinc-500">{media.mimeType}</p>
          </div>

          {/* Aviso */}
          <div className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <p>
              Esta mídia será removida permanentemente do sistema. Se ela
              estiver vinculada a produtos, posts ou outros conteúdos, esses
              vínculos serão perdidos.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isDeleting}>
            Cancelar
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Deletar permanentemente
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
