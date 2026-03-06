"use client";

import * as React from "react";
import {
  listPartnerLogosAction,
  ListPartnerLogosInput,
} from "@/app/actions/partner-logos";
import { DataTable } from "@/components/admin/data-table";
import { useResourceList } from "@/hooks/use-resource-list";
import type { PartnerLogo } from "@/types/partner-logo";
import { createColumns } from "./columns";
import { PartnerLogoToolbar } from "./partner-logo-toolbar";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

// Logos não têm filtros, apenas paginação e sorting
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface PartnerLogoFilters {}

export default function PartnerLogosPage() {
  const {
    data: partnerLogos,
    isLoading,
    pagination,
    sorting,
    handlers,
  } = useResourceList<PartnerLogo, PartnerLogoFilters, ListPartnerLogosInput>(
    listPartnerLogosAction,
    {
      initialPageSize: 10,
      initialFilters: {},
    },
  );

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
            { label: "Logos de Parceiros" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Logos de Parceiros
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Gerencie as logos exibidas como prova social no site
          </Typography>
        </div>
      </Card>
      <DataTable
        columns={columns}
        data={partnerLogos}
        pageSize={pagination.pageSize}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        total={pagination.total}
        onPaginationChange={handlers.handlePaginationChange}
        onSortingChange={handlers.handleSortingChange}
        sorting={sorting}
        isLoading={isLoading}
        toolbar={<PartnerLogoToolbar />}
      />
    </div>
  );
}
