"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Loader2, MoreHorizontal } from "lucide-react";
import Image from "next/image";

import { Media } from "@/types/media";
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
import { Avatar } from "@/components/ui/avatar";
import { deleteMediaAction } from "@/app/actions/medias/delete-media";
import { useServerAction } from "@/hooks/use-server-action";
import { toast } from "sonner";
import Link from "next/link";
import { MediaEditDialog } from "@/components/admin/media-edit-dialog";
import {
  formatFileSize,
  getMediaTypeIcon,
  getMediaTypeName,
} from "@/lib/media/utils";

interface MediaActionsProps {
  media: Media;
  onRefresh: () => void;
}

function MediaActions({ media, onRefresh }: MediaActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  const [showEditDialog, setShowEditDialog] = React.useState(false);

  const { execute: deleteMedia, isLoading: isDeleting } = useServerAction(
    deleteMediaAction,
    {
      onSuccess: () => onRefresh(),
    },
  );

  const handleDelete = () => {
    deleteMedia({ id: media.id });
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(media.url);
    toast.success("URL copiada para a área de transferência");
  };

  const handleCopyKey = () => {
    navigator.clipboard.writeText(media.key);
    toast.success("Key copiada para a área de transferência");
  };

  const handleDownload = async () => {
    try {
      // Fetch da mídia
      const response = await fetch(media.url);

      if (!response.ok) {
        throw new Error("Erro ao baixar arquivo");
      }

      // Converte para blob
      const blob = await response.blob();

      // Cria URL temporária
      const blobUrl = window.URL.createObjectURL(blob);

      // Cria link temporário e trigger download
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = media.filename;
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);

      toast.success("Download iniciado");
    } catch (error) {
      console.error("Erro ao baixar arquivo:", error);
      toast.error("Erro ao baixar arquivo");
    }
  };

  const handleEditSuccess = () => {
    onRefresh();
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
          <DropdownMenuItem onClick={() => setShowEditDialog(true)}>
            Editar
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleCopyUrl}>
            Copiar URL
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleCopyKey}>
            Copiar Key
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={media.url} target="_blank" rel="noopener noreferrer">
              Abrir em nova aba
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleDownload}>
            Baixar arquivo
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

      <MediaEditDialog
        media={media}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
        onSuccess={handleEditSuccess}
      />

      <DeleteConfirmationDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDelete}
        itemName={media.title || media.filename}
        title="Excluir mídia?"
        confirmText="Sim, excluir"
      />
    </>
  );
}

export const createColumns = (onRefresh: () => void): ColumnDef<Media>[] => [
  {
    id: "actions",
    size: 60,
    enableResizing: false,
    cell: ({ row }) => (
      <MediaActions media={row.original} onRefresh={onRefresh} />
    ),
  },
  {
    accessorKey: "preview",
    size: 100,
    enableResizing: false,
    enableSorting: false,
    header: ({ column }) => (
      <div className="flex justify-center">
        <DataTableColumnHeader column={column} title="Preview" />
      </div>
    ),
    cell: ({ row }) => {
      const media = row.original;
      const MediaIcon = getMediaTypeIcon(media.type);
      return (
        <div className="flex justify-center">
          {media.type === "IMAGE" && media.url ? (
            <Avatar className="flex size-14 items-center justify-center overflow-hidden border border-zinc-200 bg-zinc-100">
              <Image
                src={media.url}
                alt={media.altText || media.filename}
                width={56}
                height={56}
                className="object-cover"
              />
            </Avatar>
          ) : (
            <Avatar className="flex size-14 items-center justify-center border border-zinc-200 bg-zinc-100">
              <MediaIcon className="size-6 text-purple-800" />
            </Avatar>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "title",
    enableSorting: true, // Backend supports orderByTitle
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Título" />
    ),
    cell: ({ row }) => {
      const media = row.original;
      return (
        <div className="flex flex-col">
          <span className="font-medium">{media.title || "Sem título"}</span>
          <span className="text-muted-foreground max-w-xs truncate text-xs">
            {media.filename}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "type",
    enableSorting: false,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Tipo" />
    ),
    cell: ({ row }) => {
      const type = row.getValue("type") as string;
      return <span className="text-sm">{getMediaTypeName(type)}</span>;
    },
  },
  {
    accessorKey: "size",
    enableSorting: false,
    header: ({ column }) => (
      <div className="flex justify-center">
        <DataTableColumnHeader column={column} title="Tamanho" />
      </div>
    ),
    cell: ({ row }) => {
      const size = row.getValue("size") as string | null;
      return (
        <div className="flex justify-center">
          <span className="text-sm">
            {size ? formatFileSize(parseInt(size, 10)) : "-"}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    enableSorting: false,
    header: ({ column }) => (
      <div className="flex justify-center">
        <DataTableColumnHeader column={column} title="Status" />
      </div>
    ),
    cell: ({ row }) => {
      const status = row.getValue("status") as string;
      return (
        <div className="flex justify-center">
          {status === "UPLOADED" ? (
            <div className="flex items-center gap-2">
              <div className="size-1 rounded-full bg-green-600"></div>
              <span className="text-green-600">Enviado</span>
            </div>
          ) : status === "PENDING" ? (
            <div className="flex items-center gap-2">
              <div className="size-1 rounded-full bg-yellow-600"></div>
              <span className="text-yellow-600">Pendente</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="size-1 rounded-full bg-red-600"></div>
              <span className="text-red-600">Erro</span>
            </div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "isPublic",
    enableSorting: false,
    header: ({ column }) => (
      <div className="flex justify-center">
        <DataTableColumnHeader column={column} title="Visibilidade" />
      </div>
    ),
    cell: ({ row }) => {
      const isPublic = row.getValue("isPublic") as boolean;
      return (
        <div className="flex justify-center">
          {isPublic ? (
            <span className="text-sm text-blue-600">Público</span>
          ) : (
            <span className="text-sm text-zinc-500">Privado</span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "createdAt",
    enableSorting: true, // Backend supports orderByCreatedAt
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
