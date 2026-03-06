"use client";

import * as React from "react";
import { listProductsAction, ListProductsInput } from "@/app/actions/products";
import { DataTable } from "@/components/admin/data-table";
import { useResourceList } from "@/hooks/use-resource-list";
import { useDebounce } from "@/hooks/use-debounce";
import { hasActiveFilters } from "@/lib/list-page-utils";
import type { Product } from "@/types/product";
import { createColumns } from "./columns";
import { ProductToolbar } from "./product-toolbar";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

// Tipos dos filtros da página
interface ProductFilters {
  name: string;
  categoryId: string;
  isFeatured: string;
  status: string;
}

export default function ListProductsPage() {
  // Estado local para o input de nome (com debounce)
  const [nameInput, setNameInput] = React.useState("");

  // Aplica debounce no input de nome
  const debouncedName = useDebounce(nameInput, 500);

  // Hook useResourceList encapsula toda lógica de paginação, sorting e filtros
  const {
    data: products,
    isLoading,
    pagination,
    sorting,
    filters,
    handlers,
  } = useResourceList<Product, ProductFilters, ListProductsInput>(
    listProductsAction,
    {
      initialPageSize: 10,
      initialFilters: {
        name: "",
        categoryId: "",
        isFeatured: "",
        status: "",
      },
    },
  );

  // Atualiza o filtro de nome quando o debounced value mudar
  React.useEffect(() => {
    handlers.handleFilterChange("name", debouncedName);
  }, [debouncedName]);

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
            { label: "Produtos" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Produtos
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Gerencie os produtos da sua loja
          </Typography>
        </div>
      </Card>
      <DataTable
        columns={columns}
        data={products}
        pageSize={pagination.pageSize}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        total={pagination.total}
        onPaginationChange={handlers.handlePaginationChange}
        onSortingChange={handlers.handleSortingChange}
        sorting={sorting}
        isLoading={isLoading}
        toolbar={
          <ProductToolbar
            nameFilter={nameInput}
            categoryFilter={filters.categoryId}
            isFeaturedFilter={filters.isFeatured}
            statusFilter={filters.status}
            onNameChange={setNameInput}
            onCategoryChange={(value) =>
              handlers.handleFilterChange("categoryId", value)
            }
            onIsFeaturedChange={(value) =>
              handlers.handleFilterChange("isFeatured", value)
            }
            onStatusChange={(value) =>
              handlers.handleFilterChange("status", value)
            }
            onClearFilters={() => {
              setNameInput("");
              handlers.handleClearFilters();
            }}
            hasActiveFilters={hasActiveFilters(filters)}
            onCreateProduct="/admin/products/create"
          />
        }
      />
    </div>
  );
}
