"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Loader2, MoreHorizontal } from "lucide-react";
import Link from "next/link";

import { ProductCategory } from "@/types/category";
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
import { deleteCategoryAction } from "@/app/actions/categories/delete-category";
import { useServerAction } from "@/hooks/use-server-action";

interface CategoryActionsProps {
  category: ProductCategory;
  onRefresh: () => void;
}

function CategoryActions({ category, onRefresh }: CategoryActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);

  const { execute: deleteCategory, isLoading: isDeleting } = useServerAction(
    deleteCategoryAction,
    {
      onSuccess: () => onRefresh(),
    },
  );

  const handleDelete = () => {
    deleteCategory({ id: category.id });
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
            <Link href={`/admin/categories/${category.id}`}>Ver detalhes</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`/admin/categories/${category.id}/edit`}>Editar</Link>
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
        itemName={category.name}
        title="Excluir categoria?"
        confirmText="Sim, excluir"
      />
    </>
  );
}

export const createColumns = (
  onRefresh: () => void,
): ColumnDef<ProductCategory>[] => [
  {
    id: "actions",
    size: 60,
    enableResizing: false,
    cell: ({ row }) => (
      <CategoryActions category={row.original} onRefresh={onRefresh} />
    ),
  },
  {
    accessorKey: "name",
    enableSorting: true, // Backend supports orderByName
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Nome" />
    ),
    cell: ({ row }) => {
      const category = row.original;
      return (
        <div className="flex flex-col">
          <span className="font-medium">{category.name}</span>
          <span className="text-muted-foreground text-xs">{category.slug}</span>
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
