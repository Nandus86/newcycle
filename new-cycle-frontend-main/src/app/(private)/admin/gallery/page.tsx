"use client";

import * as React from "react";
import {
  listGalleryItemsAction,
  ListGalleryItemsInput,
} from "@/app/actions/gallery";
import { DataTable } from "@/components/admin/data-table";
import { useResourceList } from "@/hooks/use-resource-list";
import type { GalleryItem } from "@/types/gallery";
import { createColumns } from "./columns";
import { GalleryToolbar } from "./gallery-toolbar";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

// Galeria não possui filtros, apenas paginação e sorting
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface GalleryFilters {}

export default function GalleryPage() {
  const {
    data: galleryItems,
    isLoading,
    pagination,
    sorting,
    handlers,
  } = useResourceList<GalleryItem, GalleryFilters, ListGalleryItemsInput>(
    listGalleryItemsAction,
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
          items={[{ label: "Dashboard", href: "/admin" }, { label: "Galeria" }]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Imagens da Galeria
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Gerencie a vitrine visual exibida na página inicial
          </Typography>
        </div>
      </Card>
      <DataTable
        columns={columns}
        data={galleryItems}
        pageSize={pagination.pageSize}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        total={pagination.total}
        onPaginationChange={handlers.handlePaginationChange}
        onSortingChange={handlers.handleSortingChange}
        sorting={sorting}
        isLoading={isLoading}
        toolbar={<GalleryToolbar />}
      />
    </div>
  );
}
