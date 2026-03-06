"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Loader2, MoreHorizontal } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

import { Banner } from "@/types/banner";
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
import { deleteBannerAction } from "@/app/actions/banners/delete-banner";
import { useServerAction } from "@/hooks/use-server-action";
import { getMediaTypeIcon } from "@/lib/media/utils";

interface BannerActionsProps {
  banner: Banner;
  onRefresh: () => void;
}

function BannerActions({ banner, onRefresh }: BannerActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);

  const { execute: deleteBanner, isLoading: isDeleting } = useServerAction(
    deleteBannerAction,
    {
      onSuccess: () => onRefresh(),
    },
  );

  const handleDelete = () => {
    deleteBanner({ id: banner.id });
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
            <Link href={`/admin/banners/${banner.id}/edit`}>Editar</Link>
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
        itemName={`Banner ${banner.media.filename}`}
        title="Excluir banner?"
        confirmText="Sim, excluir"
      />
    </>
  );
}

export const createColumns = (onRefresh: () => void): ColumnDef<Banner>[] => [
  {
    id: "actions",
    size: 60,
    enableResizing: false,
    cell: ({ row }) => (
      <BannerActions banner={row.original} onRefresh={onRefresh} />
    ),
  },
  {
    id: "thumbnail",
    header: "Preview",
    size: 120,
    enableResizing: false,
    enableSorting: false,
    cell: ({ row }) => {
      const banner = row.original;
      const media = banner.media;
      const MediaIcon = getMediaTypeIcon(media.type);
      return (
        <div className="relative h-16 w-28 overflow-hidden rounded-md border">
          {media.type === "IMAGE" && media.url ? (
            <Image
              src={banner.media.url}
              alt={banner.media.altText || banner.media.filename}
              fill
              className="object-cover"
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
    id: "filename",
    accessorFn: (row) => row.media.filename,
    header: "Arquivo",
    cell: ({ row }) => {
      const banner = row.original;
      return (
        <div className="flex flex-col">
          <span className="max-w-xs truncate font-medium">
            {banner.media.title || banner.media.filename}
          </span>
          {banner.media.title && (
            <span className="text-muted-foreground max-w-xs truncate text-xs">
              {banner.media.filename}
            </span>
          )}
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
