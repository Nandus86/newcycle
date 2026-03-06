"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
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
import { listCategoriesAction } from "@/app/actions/categories";
import type { ProductCategory } from "@/types/category";
import Link from "next/link";

interface ProductToolbarProps {
  nameFilter: string;
  categoryFilter: string;
  isFeaturedFilter: string;
  statusFilter: string;
  onCreateProduct: string;
  onNameChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onIsFeaturedChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

export function ProductToolbar({
  nameFilter,
  categoryFilter,
  isFeaturedFilter,
  statusFilter,
  onNameChange,
  onCategoryChange,
  onIsFeaturedChange,
  onStatusChange,
  onClearFilters,
  onCreateProduct,
  hasActiveFilters,
}: ProductToolbarProps) {
  // Search categories function for SearchableSelect
  const handleCategorySearch = React.useCallback(
    async (query: string): Promise<ProductCategory[]> => {
      try {
        const response = await listCategoriesAction({
          name: query,
          take: 15,
        });

        if (response.success && response.data) {
          return response.data.productCategories;
        }

        return [];
      } catch (error) {
        console.error("Error searching categories:", error);
        return [];
      }
    },
    [],
  );
  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <Input
          placeholder="Buscar por nome..."
          value={nameFilter}
          onChange={(e) => onNameChange(e.target.value)}
          className="w-full lg:w-[200px]"
          aria-label="Buscar produtos por nome"
        />

        <SearchableSelect<ProductCategory>
          value={categoryFilter || ""}
          onChange={onCategoryChange}
          onSearch={handleCategorySearch}
          getOptionValue={(category) => category.id}
          getOptionLabel={(category) => category.name}
          placeholder="Todas as categorias"
          searchPlaceholder="Buscar categoria..."
          emptyMessage="Nenhuma categoria encontrada"
          className="w-full lg:w-[200px]"
        />

        <Select
          value={isFeaturedFilter || ""}
          onValueChange={(value) =>
            onIsFeaturedChange(value === "" ? "" : value)
          }
        >
          <SelectTrigger
            className="w-full lg:w-[200px]"
            aria-label="Filtrar por destaque"
          >
            <SelectValue placeholder="Todos os destaques" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="true">Em destaque</SelectItem>
            <SelectItem value="false">Sem destaque</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={statusFilter || ""}
          onValueChange={(value) => onStatusChange(value === "" ? "" : value)}
        >
          <SelectTrigger
            className="w-full lg:w-[200px]"
            aria-label="Filtrar por status"
          >
            <SelectValue placeholder="Todos os status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="PUBLISHED">Publicado</SelectItem>
            <SelectItem value="DRAFT">Rascunho</SelectItem>
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <Button
            variant="destructive"
            size="sm"
            onClick={onClearFilters}
            className="px-2"
            aria-label="Limpar todos os filtros"
          >
            <FilterX className="mr-1 size-5" />
          </Button>
        )}
      </div>
      <Button asChild size={"sm"} aria-label="Criar produto">
        <Link href={onCreateProduct}>Adicionar produto</Link>
      </Button>
    </>
  );
}
