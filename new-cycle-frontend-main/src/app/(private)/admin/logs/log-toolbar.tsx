"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FilterX } from "lucide-react";
import { cn } from "@/lib/utils";
import { AUDIT_ACTION_LABELS, AUDIT_RESOURCE_LABELS } from "./columns";

interface AuditLogToolbarProps {
  resourceType: string;
  action: string;
  resourceId: string;
  userId: string;
  onResourceTypeChange: (value: string) => void;
  onActionChange: (value: string) => void;
  onResourceIdChange: (value: string) => void;
  onUserIdChange: (value: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
  userIdHasError?: boolean;
}

export function AuditLogToolbar({
  resourceType,
  action,
  resourceId,
  userId,
  onResourceTypeChange,
  onActionChange,
  onResourceIdChange,
  onUserIdChange,
  onClearFilters,
  hasActiveFilters,
  userIdHasError = false,
}: AuditLogToolbarProps) {
  const ALL_VALUE = "all";

  const resourceValue = resourceType || ALL_VALUE;
  const actionValue = action || ALL_VALUE;

  return (
    <div className="flex flex-1 flex-wrap items-center gap-4">
      <Select
        value={resourceValue}
        onValueChange={(value) =>
          onResourceTypeChange(value === ALL_VALUE ? "" : value)
        }
      >
        <SelectTrigger
          className="w-full lg:w-[220px]"
          aria-label="Filtrar por recurso"
        >
          <SelectValue placeholder="Todos os recursos" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>Todos os recursos</SelectItem>
          {Object.entries(AUDIT_RESOURCE_LABELS).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={actionValue}
        onValueChange={(value) =>
          onActionChange(value === ALL_VALUE ? "" : value)
        }
      >
        <SelectTrigger
          className="w-full lg:w-[220px]"
          aria-label="Filtrar por ação"
        >
          <SelectValue placeholder="Todas as ações" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ALL_VALUE}>Todas as ações</SelectItem>
          {Object.entries(AUDIT_ACTION_LABELS).map(([value, label]) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Input
        placeholder="ID do recurso"
        value={resourceId}
        onChange={(event) => onResourceIdChange(event.target.value)}
        className="w-full lg:w-[220px]"
        aria-label="Filtrar por ID do recurso"
      />

      <div className="flex flex-col gap-1">
        <Input
          placeholder="UUID do usuário"
          value={userId}
          onChange={(event) => onUserIdChange(event.target.value)}
          className={cn(
            "w-full lg:w-[240px]",
            userIdHasError
              ? "border-destructive focus-visible:ring-destructive"
              : "",
          )}
          aria-label="Filtrar por usuário"
        />
        {userIdHasError && (
          <span className="text-destructive text-xs">
            Informe um UUID completo para aplicar o filtro.
          </span>
        )}
      </div>

      {hasActiveFilters && (
        <Button
          variant="destructive"
          size="sm"
          onClick={onClearFilters}
          className="px-2"
          aria-label="Limpar filtros"
        >
          <FilterX className="mr-1 size-5" />
        </Button>
      )}
    </div>
  );
}
