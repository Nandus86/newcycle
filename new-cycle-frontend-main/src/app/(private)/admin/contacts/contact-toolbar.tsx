"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FilterX, Download, Loader2 } from "lucide-react";
import Link from "next/link";
import { exportContactsCSVAction } from "@/app/actions/contacts/export-contacts-csv";
import { toast } from "sonner";

interface ContactToolbarProps {
  nameFilter: string;
  onNameChange: (value: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

export function ContactToolbar({
  nameFilter,
  onNameChange,
  onClearFilters,
  hasActiveFilters,
}: ContactToolbarProps) {
  const [isExporting, setIsExporting] = React.useState(false);

  const handleExportCsv = async () => {
    setIsExporting(true);
    try {
      const response = await exportContactsCSVAction();

      if (response.success && response.data) {
        // Criar um blob e forçar download
        const blob = new Blob([response.data], { type: "text/csv" });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `contatos-${new Date().toISOString().split("T")[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        toast.success("CSV exportado com sucesso!");
      } else {
        toast.error(response.message || "Erro ao exportar CSV");
      }
    } catch (error) {
      console.error("Erro ao exportar CSV:", error);
      toast.error("Erro ao exportar CSV");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <Input
          placeholder="Buscar por nome..."
          value={nameFilter}
          onChange={(e) => onNameChange(e.target.value)}
          className="w-full lg:w-[300px]"
          aria-label="Buscar contatos por nome"
        />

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

        <Button
          variant="outline"
          size="sm"
          onClick={handleExportCsv}
          disabled={isExporting}
          aria-label="Exportar contatos em CSV"
        >
          {isExporting ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Download className="mr-2 h-4 w-4" />
          )}
          Exportar CSV
        </Button>
      </div>
      <Button asChild size="sm" aria-label="Criar contato">
        <Link href="/admin/contacts/create">Adicionar contato</Link>
      </Button>
    </>
  );
}
