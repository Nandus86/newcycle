"use client";

import * as React from "react";
import { listCategoriesAction } from "@/app/actions/categories";
import { DataTable } from "@/components/admin/data-table";
import { useResourceList } from "@/hooks/use-resource-list";
import { useDebounce } from "@/hooks/use-debounce";
import { hasActiveFilters } from "@/lib/list-page-utils";
import type { ProductCategory, ListCategoriesInput } from "@/types/category";
import { createColumns } from "./columns";
import { CategoryToolbar } from "./category-toolbar";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

// Tipos dos filtros da página
interface CategoryFilters {
  name: string;
}

export default function ListCategoriesPage() {
  // Estado local para o input (sem debounce)
  const [nameInput, setNameInput] = React.useState("");

  // Aplica debounce no input de nome
  const debouncedName = useDebounce(nameInput, 500);

  // Hook useResourceList encapsula toda lógica de paginação, sorting e filtros
  const {
    data: categories,
    isLoading,
    pagination,
    sorting,
    filters,
    handlers,
  } = useResourceList<ProductCategory, CategoryFilters, ListCategoriesInput>(
    listCategoriesAction,
    {
      initialPageSize: 10,
      initialFilters: { name: "" },
    },
  );

  // Atualiza o filtro quando o debounced value mudar
  React.useEffect(() => {
    handlers.handleFilterChange("name", debouncedName);
  }, [debouncedName]); // handlers não precisa estar nas deps pois é estável

  // Cria colunas com callback de refresh
  const columns = React.useMemo(
    () => createColumns(handlers.refetch),
    [handlers.refetch],
  );

  return (
    <div className="flex flex-1 flex-col gap-12">
      <Card>
        <Breadcrumb
          variant="light"
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Categorias" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Categorias
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Gerencie as categorias dos produtos
          </Typography>
        </div>
      </Card>
      <DataTable
        columns={columns}
        data={categories}
        pageSize={pagination.pageSize}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        total={pagination.total}
        onPaginationChange={handlers.handlePaginationChange}
        onSortingChange={handlers.handleSortingChange}
        sorting={sorting}
        isLoading={isLoading}
        toolbar={
          <CategoryToolbar
            nameFilter={nameInput}
            onNameChange={setNameInput}
            onClearFilters={() => {
              setNameInput("");
              handlers.handleClearFilters();
            }}
            hasActiveFilters={hasActiveFilters(filters)}
          />
        }
      />
    </div>
  );
}
