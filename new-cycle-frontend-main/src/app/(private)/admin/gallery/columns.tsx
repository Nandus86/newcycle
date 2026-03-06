"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Loader2, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

import { GalleryItem } from "@/types/gallery";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTableColumnHeader } from "@/components/admin/data-table-column-header";
import { DeleteConfirmationDialog } from "@/components/admin/delete-confirmation-dialog";
import { deleteGalleryItemAction } from "@/app/actions/gallery/delete-gallery-item";
import { useServerAction } from "@/hooks/use-server-action";
import { getMediaTypeIcon } from "@/lib/media/utils";

interface GalleryItemActionsProps {
  galleryItem: GalleryItem;
  onRefresh: () => void;
}

function GalleryItemActions({
  galleryItem,
  onRefresh,
}: GalleryItemActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);

  const { execute: deleteGalleryItem, isLoading: isDeleting } = useServerAction(
    deleteGalleryItemAction,
    {
      onSuccess: () => onRefresh(),
    },
  );

  const handleDelete = () => {
    deleteGalleryItem({ id: galleryItem.id });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0" disabled={isDeleting}>
            <span className="sr-only">Abrir menu</span>
            {isDeleting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <MoreHorizontal className="h-4 w-4" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuLabel>Ações</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href={`/admin/gallery/${galleryItem.id}/edit`}>Editar</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive"
            onClick={() => setShowDeleteDialog(true)}
            disabled={isDeleting}
          >
            Excluir
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DeleteConfirmationDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDelete}
        itemName={`Imagem ${galleryItem.name}`}
        title="Excluir imagem?"
        confirmText="Sim, excluir"
      />
    </>
  );
}

export const createColumns = (
  onRefresh: () => void,
): ColumnDef<GalleryItem>[] => [
  {
    id: "actions",
    size: 60,
    enableResizing: false,
    cell: ({ row }) => (
      <GalleryItemActions galleryItem={row.original} onRefresh={onRefresh} />
    ),
  },
  {
    id: "thumbnail",
    header: "Preview",
    size: 120,
    enableResizing: false,
    enableSorting: false,
    cell: ({ row }) => {
      const galleryItem = row.original;
      const media = galleryItem.media;
      const MediaIcon = getMediaTypeIcon(media.type);
      return (
        <div className="relative h-16 w-28 overflow-hidden rounded-md border">
          {media.type === "IMAGE" && media.url ? (
            <Image
              src={media.url}
              alt={media.altText || galleryItem.name || media.filename}
              fill
              className="bg-white object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-zinc-50">
              <MediaIcon className="size-6 text-purple-800" />
            </div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "name",
    header: "Título",
    cell: ({ row }) => {
      const galleryItem = row.original;
      return (
        <div className="flex flex-col">
          <span className="max-w-xs truncate font-medium">
            {galleryItem.name}
          </span>
          <span className="text-muted-foreground max-w-xs truncate text-xs">
            {galleryItem.media.title || galleryItem.media.filename}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "link",
    header: "Link",
    size: 200,
    cell: ({ row }) => {
      const link = row.getValue("link") as string | null;
      return link ? (
        <Link
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex max-w-[200px] items-center gap-1 truncate text-sm hover:underline"
        >
          <span className="truncate">{link}</span>
        </Link>
      ) : (
        <span className="text-muted-foreground text-sm">Sem link</span>
      );
    },
  },
  {
    accessorKey: "createdAt",
    enableSorting: true,
    size: 150,
    enableResizing: false,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Criado em" />
    ),
    cell: ({ row }) => {
      const date = new Date(row.getValue("createdAt"));
      return (
        <span className="text-sm">
          {date.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          })}
        </span>
      );
    },
  },
];
