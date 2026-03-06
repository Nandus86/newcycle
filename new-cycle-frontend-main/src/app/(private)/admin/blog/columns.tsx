"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { ImageOff, Loader2, MoreHorizontal } from "lucide-react";
import Link from "next/link";

import { Post } from "@/types/post";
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
import Image from "next/image";
import { Avatar } from "@/components/ui/avatar";
import { deletePostAction } from "@/app/actions/posts/delete-post";
import { updatePostStatusAction } from "@/app/actions/posts/update-post-status";
import { useServerAction } from "@/hooks/use-server-action";

interface PostActionsProps {
  post: Post;
  onRefresh: () => void;
}

function PostActions({ post, onRefresh }: PostActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);

  const { execute: toggleStatus, isLoading: isTogglingStatus } =
    useServerAction(updatePostStatusAction, {
      onSuccess: () => onRefresh(),
    });

  const { execute: deletePost, isLoading: isDeleting } = useServerAction(
    deletePostAction,
    {
      onSuccess: () => onRefresh(),
    },
  );

  const handleToggleStatus = () => {
    const newStatus = post.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    toggleStatus({
      id: post.id,
      status: newStatus,
    });
  };

  const handleDelete = () => {
    deletePost({ id: post.id });
  };

  const isAnyActionLoading = isTogglingStatus || isDeleting;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="h-8 w-8 p-0"
            disabled={isAnyActionLoading}
          >
            <span className="sr-only">Abrir menu</span>
            {isAnyActionLoading ? (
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
            <Link href={`/admin/blog/${post.id}`}>Ver detalhes</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`/blog/${post.slug}`}>Ver ao vivo</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`/admin/blog/${post.id}/edit`}>Editar</Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={handleToggleStatus}
            disabled={isAnyActionLoading}
          >
            {post.status === "PUBLISHED"
              ? "Marcar como rascunho"
              : "Publicar post"}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-destructive"
            onClick={() => setShowDeleteDialog(true)}
            disabled={isAnyActionLoading}
          >
            Excluir
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <DeleteConfirmationDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDelete}
        itemName={post.title}
        title="Excluir post?"
        confirmText="Sim, excluir"
      />
    </>
  );
}

export const createColumns = (onRefresh: () => void): ColumnDef<Post>[] => [
  {
    id: "actions",
    size: 60,
    enableResizing: false,
    cell: ({ row }) => (
      <PostActions post={row.original} onRefresh={onRefresh} />
    ),
  },
  {
    accessorKey: "featuredImage",
    size: 100,
    enableResizing: false,
    enableSorting: false,
    header: ({ column }) => (
      <div className="flex justify-center">
        <DataTableColumnHeader column={column} title="Imagem" />
      </div>
    ),
    cell: ({ row }) => {
      const post = row.original;
      return (
        <div className="flex justify-center">
          {post.featuredImage ? (
            <Avatar className="flex size-14 items-center justify-center border border-zinc-200 bg-zinc-100">
              <Image
                src={post.featuredImage?.url}
                alt={post.featuredImage?.altText || "Imagem do post"}
                width={28}
                height={28}
              />
            </Avatar>
          ) : (
            <Avatar className="flex size-14 items-center justify-center border border-zinc-200 bg-zinc-100">
              <ImageOff className="size-6 text-zinc-400" />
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
      const post = row.original;
      return (
        <div className="flex flex-col">
          <span className="font-medium">{post.title}</span>
          <span className="text-muted-foreground text-xs">{post.slug}</span>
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
          {status === "PUBLISHED" ? (
            <div className="flex items-center gap-2">
              <div className="size-1 rounded-full bg-green-600"></div>
              <span className="text-green-600">Publicado</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="size-1 rounded-full bg-zinc-600"></div>
              <span className="text-zinc-600">Rascunho</span>
            </div>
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
