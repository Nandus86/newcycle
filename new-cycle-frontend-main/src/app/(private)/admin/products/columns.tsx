"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { ImageOff, Loader2, MoreHorizontal, Star, StarOff } from "lucide-react";
import Link from "next/link";

import { Product } from "@/types/product";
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
import { updateProductStatusAction } from "@/app/actions/products/update-product-status";
import { updateProductFeaturedAction } from "@/app/actions/products/update-product-featured";
import { deleteProductAction } from "@/app/actions/products/delete-product";
import { useServerAction } from "@/hooks/use-server-action";

interface ProductActionsProps {
  product: Product;
  onRefresh: () => void;
}

function ProductActions({ product, onRefresh }: ProductActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);

  const { execute: toggleFeatured, isLoading: isTogglingFeatured } =
    useServerAction(updateProductFeaturedAction, {
      onSuccess: () => onRefresh(),
    });

  const { execute: toggleStatus, isLoading: isTogglingStatus } =
    useServerAction(updateProductStatusAction, {
      onSuccess: () => onRefresh(),
    });

  const { execute: deleteProduct, isLoading: isDeleting } = useServerAction(
    deleteProductAction,
    {
      onSuccess: () => onRefresh(),
    },
  );

  const handleToggleFeatured = () => {
    toggleFeatured({
      id: product.id,
      isFeatured: !product.isFeatured,
    });
  };

  const handleToggleStatus = () => {
    const newStatus = product.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    toggleStatus({
      id: product.id,
      status: newStatus,
    });
  };

  const handleDelete = () => {
    deleteProduct({ id: product.id });
  };

  const isAnyActionLoading =
    isTogglingFeatured || isTogglingStatus || isDeleting;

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
            <Link href={`/admin/products/${product.id}`}>Ver detalhes</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`/produtos/${product.slug}`}>Ver ao vivo</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`/admin/products/${product.id}/edit`}>Editar</Link>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={handleToggleFeatured}
            disabled={isAnyActionLoading}
          >
            {product.isFeatured ? "Remover destaque" : "Adicionar destaque"}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={handleToggleStatus}
            disabled={isAnyActionLoading}
          >
            {product.status === "PUBLISHED"
              ? "Marcar como rascunho"
              : "Publicar produto"}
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
        itemName={product.name}
        title="Excluir produto?"
        confirmText="Sim, excluir"
      />
    </>
  );
}

export const createColumns = (onRefresh: () => void): ColumnDef<Product>[] => [
  {
    id: "actions",
    size: 60,
    enableResizing: false,
    cell: ({ row }) => (
      <ProductActions product={row.original} onRefresh={onRefresh} />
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
      const product = row.original;
      return (
        <div className="flex justify-center">
          <Avatar className="flex size-14 items-center justify-center border border-zinc-200 bg-zinc-100">
            {product.featuredImage ? (
              <Image
                src={product.featuredImage?.url}
                alt={product.featuredImage?.altText || "Imagem do produto"}
                fill
                className="object-contain"
              />
            ) : (
              <ImageOff className="size-6 text-zinc-400" />
            )}
          </Avatar>
        </div>
      );
    },
  },
  {
    accessorKey: "name",
    enableSorting: true, // Backend supports orderByName
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Nome" />
    ),
    cell: ({ row }) => {
      const product = row.original;
      return (
        <div className="flex flex-col">
          <span className="font-medium">{product.name}</span>
          <span className="text-muted-foreground text-xs">{product.slug}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "category",
    enableSorting: false, // Backend doesn't support sorting by category
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Categoria" />
    ),
    cell: ({ row }) => {
      const category = row.original.category;
      return category ? (
        <span className="text-sm">{category.name}</span>
      ) : (
        <span className="text-muted-foreground text-sm">Sem categoria</span>
      );
    },
  },
  {
    accessorKey: "status",
    enableSorting: false, // Backend doesn't support sorting by status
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
    accessorKey: "isFeatured",
    enableSorting: false,
    header: ({ column }) => (
      <div className="flex justify-center">
        <DataTableColumnHeader column={column} title="Destaque" />
      </div>
    ),
    cell: ({ row }) => {
      const isFeatured = row.getValue("isFeatured") as boolean;

      return (
        <div className="flex justify-center">
          {isFeatured ? (
            <div className="w-fit rounded-full bg-sky-600 p-1">
              <Star className="size-4 text-white" />
            </div>
          ) : (
            <StarOff className="size-5 text-zinc-500" />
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
