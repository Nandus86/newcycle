"use client";

import * as React from "react";
import { listQuotesAction, ListQuotesInput } from "@/app/actions/quotes";
import { DataTable } from "@/components/admin/data-table";
import { useResourceList } from "@/hooks/use-resource-list";
import { hasActiveFilters } from "@/lib/list-page-utils";
import type { Quote } from "@/types/quote";
import { createColumns } from "./columns";
import { QuoteToolbar } from "./quote-toolbar";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

// Tipos dos filtros da página
interface QuoteFilters {
  contactId: string;
  status: string;
}

export default function ListQuotesPage() {
  // Hook useResourceList encapsula toda lógica de paginação, sorting e filtros
  const {
    data: quotes,
    isLoading,
    pagination,
    sorting,
    filters,
    handlers,
  } = useResourceList<Quote, QuoteFilters, ListQuotesInput>(listQuotesAction, {
    initialPageSize: 10,
    initialFilters: {
      contactId: "",
      status: "",
    },
  });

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
            { label: "Cotações" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Cotações
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Gerencie as cotações de produtos solicitadas pelos clientes
          </Typography>
        </div>
      </Card>
      <DataTable
        columns={columns}
        data={quotes}
        pageSize={pagination.pageSize}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        total={pagination.total}
        onPaginationChange={handlers.handlePaginationChange}
        onSortingChange={handlers.handleSortingChange}
        sorting={sorting}
        isLoading={isLoading}
        toolbar={
          <QuoteToolbar
            contactFilter={filters.contactId}
            statusFilter={filters.status}
            onContactChange={(value) =>
              handlers.handleFilterChange("contactId", value)
            }
            onStatusChange={(value) =>
              handlers.handleFilterChange("status", value)
            }
            onClearFilters={handlers.handleClearFilters}
            hasActiveFilters={hasActiveFilters(filters)}
          />
        }
      />
    </div>
  );
}
