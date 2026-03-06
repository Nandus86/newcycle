"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FilterX } from "lucide-react";
import Link from "next/link";

interface CategoryToolbarProps {
  nameFilter: string;
  onNameChange: (value: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

export function CategoryToolbar({
  nameFilter,
  onNameChange,
  onClearFilters,
  hasActiveFilters,
}: CategoryToolbarProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <Input
          placeholder="Buscar por nome..."
          value={nameFilter}
          onChange={(e) => onNameChange(e.target.value)}
          className="w-full lg:w-[300px]"
          aria-label="Buscar categorias por nome"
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
      </div>
      <Button asChild size="sm" aria-label="Criar categoria">
        <Link href="/admin/categories/create">Adicionar categoria</Link>
      </Button>
    </>
  );
}
