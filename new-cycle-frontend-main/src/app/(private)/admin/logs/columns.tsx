"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AuditAction, AuditLog, AuditResourceType } from "@/types/log";

export const AUDIT_ACTION_LABELS: Record<AuditAction, string> = {
  CREATE: "Criação",
  UPDATE: "Atualização",
  DELETE: "Remoção",
  STATUS_UPDATE: "Status",
  FEATURED_UPDATE: "Destaque",
};

export const AUDIT_RESOURCE_LABELS: Record<AuditResourceType, string> = {
  user: "Usuário",
  product: "Produto",
  "product-category": "Categoria de produto",
  "product-specification": "Especificação de produto",
  contact: "Contato",
  media: "Mídia",
  post: "Post",
  quote: "Cotação",
  banner: "Banner",
  gallery: "Galeria",
  "partner-logo": "Logo de parceiro",
};

const ACTION_BADGE_STYLES: Record<AuditAction, string> = {
  CREATE: "border-emerald-400/80 bg-emerald-400/10 text-emerald-500",
  UPDATE: "border-blue-400/80 bg-blue-400/10 text-blue-500",
  DELETE: "border-red-400/80 bg-red-400/10 text-red-500",
  STATUS_UPDATE: "border-amber-400/80 bg-amber-400/10 text-amber-600",
  FEATURED_UPDATE: "border-purple-400/80 bg-purple-400/10 text-purple-500",
};

function formatDateTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

export const columns: ColumnDef<AuditLog>[] = [
  {
    accessorKey: "action",
    header: "Ação",
    cell: ({ row }) => {
      const action = row.getValue("action") as AuditAction;

      return (
        <Badge
          className={cn(
            "border-transparent text-xs font-semibold",
            ACTION_BADGE_STYLES[action],
          )}
        >
          {AUDIT_ACTION_LABELS[action]}
        </Badge>
      );
    },
    size: 140,
    enableSorting: false,
  },
  {
    accessorKey: "resourceType",
    header: "Recurso",
    cell: ({ row }) => {
      const log = row.original;
      const label = AUDIT_RESOURCE_LABELS[log.resourceType] || log.resourceType;

      return (
        <div className="space-y-1">
          <div className="font-medium">{label}</div>
          <div className="text-muted-foreground text-xs break-all">
            ID: {log.resourceId}
          </div>
        </div>
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: "user",
    header: "Usuário",
    cell: ({ row }) => {
      const { user, userId } = row.original;

      if (!user) {
        return (
          <div className="space-y-1">
            <div className="font-medium">Usuário desconhecido</div>
            <div className="text-muted-foreground text-xs break-all">
              {userId}
            </div>
          </div>
        );
      }

      return (
        <div className="space-y-1">
          <div className="font-medium">{user.name}</div>
          <div className="text-muted-foreground text-xs">{user.email}</div>
        </div>
      );
    },
    enableSorting: false,
  },
  {
    accessorKey: "createdAt",
    header: "Data",
    cell: ({ row }) => (
      <span className="text-muted-foreground text-sm">
        {formatDateTime(row.getValue("createdAt") as string)}
      </span>
    ),
    size: 170,
    enableSorting: false,
  },
];
