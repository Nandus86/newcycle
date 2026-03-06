"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Loader2, MoreHorizontal } from "lucide-react";
import Link from "next/link";

import { Quote } from "@/types/quote";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { deleteQuoteAction } from "@/app/actions/quotes/delete-quote";
import { useServerAction } from "@/hooks/use-server-action";
import type { CotationStatus } from "@/types/common";

// Quote Status badge configuration
const QUOTE_STATUS_CONFIG: Record<
  CotationStatus,
  { label: string; className: string }
> = {
  PENDING: { label: "Pendente", className: "bg-gray-500 text-white" },
  SENT: { label: "Enviada", className: "bg-blue-500 text-white" },
  RESPONDED: { label: "Respondida", className: "bg-yellow-500 text-white" },
  WON: { label: "Ganha", className: "bg-green-500 text-white" },
  LOST: { label: "Perdida", className: "bg-red-500 text-white" },
  SPAM: { label: "Spam", className: "bg-zinc-800 text-white" },
};

interface QuoteActionsProps {
  quote: Quote;
  onRefresh: () => void;
}

function QuoteActions({ quote, onRefresh }: QuoteActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);

  const { execute: deleteQuote, isLoading: isDeleting } = useServerAction(
    deleteQuoteAction,
    {
      onSuccess: () => onRefresh(),
    },
  );

  const handleDelete = () => {
    deleteQuote({ id: quote.id });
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
            <Link href={`/admin/quotes/${quote.id}`}>Ver detalhes</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`/admin/quotes/${quote.id}/edit`}>Editar</Link>
          </DropdownMenuItem>
          {quote.contact && (
            <>
              <DropdownMenuItem asChild>
                <Link
                  href={`https://wa.me/${quote.contact.phone}`}
                  target="_blank"
                  rel="noreferrer nofollow noopener"
                >
                  Enviar whatsapp
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link
                  href={`mailto:${quote.contact.email}`}
                  target="_blank"
                  rel="noreferrer nofollow noopener"
                >
                  Enviar e-mail
                </Link>
              </DropdownMenuItem>
            </>
          )}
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
        itemName={`cotação de ${quote.contact?.name || "contato desconhecido"}`}
        title="Excluir cotação?"
        confirmText="Sim, excluir"
      />
    </>
  );
}

export const createColumns = (onRefresh: () => void): ColumnDef<Quote>[] => [
  {
    id: "actions",
    size: 60,
    enableResizing: false,
    cell: ({ row }) => (
      <QuoteActions quote={row.original} onRefresh={onRefresh} />
    ),
  },
  {
    accessorKey: "contact",
    enableSorting: false,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Contato" />
    ),
    cell: ({ row }) => {
      const quote = row.original;
      const contact = quote.contact;

      return contact ? (
        <Link
          href={`/admin/contacts/${contact.id}`}
          className="text-sm font-medium hover:underline"
        >
          {contact.name}
        </Link>
      ) : (
        <span className="text-muted-foreground text-sm">Sem contato</span>
      );
    },
  },
  {
    accessorKey: "status",
    enableSorting: false,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Status" />
    ),
    cell: ({ row }) => {
      const status = row.getValue("status") as CotationStatus;
      const config = QUOTE_STATUS_CONFIG[status];

      return <Badge className={config.className}>{config.label}</Badge>;
    },
  },
  {
    accessorKey: "items",
    enableSorting: false,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Produtos" />
    ),
    cell: ({ row }) => {
      const items = row.getValue("items") as Quote["items"];
      const itemCount = items?.length || 0;
      const totalQuantity =
        items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

      return (
        <div className="text-sm">
          <div className="font-medium">
            {itemCount} {itemCount === 1 ? "produto" : "produtos"}
          </div>
          <div className="text-muted-foreground text-xs">
            {totalQuantity} {totalQuantity === 1 ? "unidade" : "unidades"}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "notes",
    enableSorting: false,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Observações" />
    ),
    cell: ({ row }) => {
      const notes = row.getValue("notes") as string | null;

      return notes ? (
        <span className="line-clamp-2 text-sm" title={notes}>
          {notes}
        </span>
      ) : (
        <span className="text-muted-foreground text-sm">-</span>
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
