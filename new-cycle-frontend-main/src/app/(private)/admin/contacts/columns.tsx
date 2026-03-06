"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Loader2, MoreHorizontal } from "lucide-react";
import Link from "next/link";

import { Contact } from "@/types/contact";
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
import { deleteContactAction } from "@/app/actions/contacts/delete-contact";
import { useServerAction } from "@/hooks/use-server-action";
import { formatPhone } from "@/lib/utils";

interface ContactActionsProps {
  contact: Contact;
  onRefresh: () => void;
}

function ContactActions({ contact, onRefresh }: ContactActionsProps) {
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);

  const { execute: deleteContact, isLoading: isDeleting } = useServerAction(
    deleteContactAction,
    {
      onSuccess: () => onRefresh(),
    },
  );

  const handleDelete = () => {
    deleteContact({ id: contact.id });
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
            <Link href={`/admin/contacts/${contact.id}`}>Ver detalhes</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href={`/admin/contacts/${contact.id}/edit`}>Editar</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link
              href={`https://wa.me/${contact.phone}`}
              target="_blank"
              rel="noreferrer nofollow noopener"
            >
              Enviar whatsapp
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link
              href={`mailto:${contact.email}`}
              target="_blank"
              rel="noreferrer nofollow noopener"
            >
              Enviar e-mail
            </Link>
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
        itemName={contact.name}
        title="Excluir contato?"
        confirmText="Sim, excluir"
      />
    </>
  );
}

export const createColumns = (onRefresh: () => void): ColumnDef<Contact>[] => [
  {
    id: "actions",
    size: 60,
    enableResizing: false,
    cell: ({ row }) => (
      <ContactActions contact={row.original} onRefresh={onRefresh} />
    ),
  },
  {
    accessorKey: "name",
    enableSorting: true,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Nome" />
    ),
    cell: ({ row }) => {
      const contact = row.original;
      return <span className="font-medium">{contact.name}</span>;
    },
  },
  {
    accessorKey: "phone",
    enableSorting: false,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Telefone" />
    ),
    cell: ({ row }) => {
      const phone = row.getValue("phone") as string;
      return (
        <Link
          href={`https://wa.me/${phone}`}
          target="_blank"
          rel="noreferrer nofollow noopener"
          className="text-sm hover:underline"
        >
          {formatPhone(phone)}
        </Link>
      );
    },
  },
  {
    accessorKey: "email",
    enableSorting: false,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Email" />
    ),
    cell: ({ row }) => {
      const email = row.getValue("email") as string | null;
      return email ? (
        <Link
          href={`mailto:${email}`}
          target="_blank"
          rel="noreferrer nofollow noopener"
          className="text-sm hover:underline"
        >
          {email}
        </Link>
      ) : (
        <span className="text-muted-foreground text-sm">-</span>
      );
    },
  },
  {
    accessorKey: "address",
    enableSorting: false,
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Endereço" />
    ),
    cell: ({ row }) => {
      const address = row.getValue("address") as string | null;
      return address ? (
        <span className="text-sm">{address}</span>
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
