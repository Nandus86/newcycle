"use client";

import * as React from "react";
import { listBannersAction, ListBannersInput } from "@/app/actions/banners";
import { DataTable } from "@/components/admin/data-table";
import { useResourceList } from "@/hooks/use-resource-list";
import type { Banner } from "@/types/banner";
import { createColumns } from "./columns";
import { BannerToolbar } from "./banner-toolbar";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

// Banners não tem filtros, apenas paginação e sorting
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface BannerFilters {}

export default function BannersPage() {
  // Hook useResourceList encapsula toda lógica de paginação e sorting
  const {
    data: banners,
    isLoading,
    pagination,
    sorting,
    handlers,
  } = useResourceList<Banner, BannerFilters, ListBannersInput>(
    listBannersAction,
    {
      initialPageSize: 10,
      initialFilters: {},
    },
  );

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
          items={[{ label: "Dashboard", href: "/admin" }, { label: "Banners" }]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Banners
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Gerencie os banners exibidos no site
          </Typography>
        </div>
      </Card>
      <DataTable
        columns={columns}
        data={banners}
        pageSize={pagination.pageSize}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        total={pagination.total}
        onPaginationChange={handlers.handlePaginationChange}
        onSortingChange={handlers.handleSortingChange}
        sorting={sorting}
        isLoading={isLoading}
        toolbar={<BannerToolbar />}
      />
    </div>
  );
}
