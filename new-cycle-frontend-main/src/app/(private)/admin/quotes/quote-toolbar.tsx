"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Button } from "@/components/ui/button";
import { FilterX } from "lucide-react";
import Link from "next/link";
import { listContactsAction } from "@/app/actions/contacts";
import type { CotationStatus } from "@/types/common";
import type { Contact } from "@/types/contact";

// Quote Status labels for filter
const QUOTE_STATUS_LABELS: Record<CotationStatus, string> = {
  PENDING: "Pendente",
  SENT: "Enviada",
  RESPONDED: "Respondida",
  WON: "Ganha",
  LOST: "Perdida",
  SPAM: "Spam",
};

interface QuoteToolbarProps {
  contactFilter: string;
  statusFilter: string;
  onContactChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

export function QuoteToolbar({
  contactFilter,
  statusFilter,
  onContactChange,
  onStatusChange,
  onClearFilters,
  hasActiveFilters,
}: QuoteToolbarProps) {
  // Search contacts function for SearchableSelect
  const handleContactSearch = React.useCallback(
    async (query: string): Promise<Contact[]> => {
      try {
        const response = await listContactsAction({
          name: query,
          take: 15,
        });

        if (response.success && response.data) {
          return response.data.contacts;
        }

        return [];
      } catch (error) {
        console.error("Error searching contacts:", error);
        return [];
      }
    },
    [],
  );
  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <SearchableSelect<Contact>
          value={contactFilter || ""}
          onChange={onContactChange}
          onSearch={handleContactSearch}
          getOptionValue={(contact) => contact.id}
          getOptionLabel={(contact) => contact.name}
          placeholder="Todos os contatos"
          searchPlaceholder="Buscar contato..."
          emptyMessage="Nenhum contato encontrado"
          className="w-full lg:w-[240px]"
        />

        <Select
          value={statusFilter || ""}
          onValueChange={(value) => onStatusChange(value === "" ? "" : value)}
        >
          <SelectTrigger
            className="w-full lg:w-[220px]"
            aria-label="Filtrar por status"
          >
            <SelectValue placeholder="Todos os status" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(QUOTE_STATUS_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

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
      <Button asChild size="sm" aria-label="Criar cotação">
        <Link href="/admin/quotes/create">Adicionar cotação</Link>
      </Button>
    </>
  );
}
