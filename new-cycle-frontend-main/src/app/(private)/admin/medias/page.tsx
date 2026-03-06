"use client";

import * as React from "react";
import { listMediaAction, ListMediaInput } from "@/app/actions/medias";
import { DataTable } from "@/components/admin/data-table";
import { useResourceList } from "@/hooks/use-resource-list";
import { useDebounce } from "@/hooks/use-debounce";
import { hasActiveFilters } from "@/lib/list-page-utils";
import type { Media } from "@/types/media";
import { createColumns } from "./columns";
import { MediaToolbar } from "./media-toolbar";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { MediaUploader } from "@/components/admin/media-uploader";

// Tipos dos filtros da página
interface MediaFilters {
  title: string;
  type: string;
}

export default function MediaGalleryPage() {
  // Estado local para o input de título (com debounce)
  const [titleInput, setTitleInput] = React.useState("");

  // Aplica debounce no filtro de título
  const debouncedTitle = useDebounce(titleInput, 500);

  // Modal de upload (estado local da UI, não faz parte da lógica de listagem)
  const [uploadDialogOpen, setUploadDialogOpen] = React.useState(false);

  // Hook useResourceList encapsula toda lógica de paginação, sorting e filtros
  const {
    data: medias,
    isLoading,
    pagination,
    sorting,
    filters,
    handlers,
  } = useResourceList<Media, MediaFilters, ListMediaInput>(listMediaAction, {
    initialPageSize: 10,
    initialFilters: {
      title: "",
      type: "all",
    },
  });

  // Atualiza o filtro de título quando o debounced value mudar
  React.useEffect(() => {
    handlers.handleFilterChange("title", debouncedTitle);
  }, [debouncedTitle]);

  // Callback para refresh após upload bem-sucedido
  const handleUploadSuccess = () => {
    handlers.refetch();
  };

  // Cria as colunas com callback de refresh
  const columns = React.useMemo(
    () => createColumns(handlers.refetch),
    [handlers.refetch],
  );

  return (
    <div className="flex flex-1 flex-col gap-12">
      <Card>
        <Breadcrumb
          variant="light"
          items={[{ label: "Dashboard", href: "/admin" }, { label: "Mídias" }]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Mídias
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Gerencie imagens, vídeos e documentos do sistema
          </Typography>
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={medias}
        pageSize={pagination.pageSize}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        total={pagination.total}
        onPaginationChange={handlers.handlePaginationChange}
        onSortingChange={handlers.handleSortingChange}
        sorting={sorting}
        isLoading={isLoading}
        toolbar={
          <MediaToolbar
            titleFilter={titleInput}
            typeFilter={filters.type}
            onTitleChange={setTitleInput}
            onTypeChange={(value) => handlers.handleFilterChange("type", value)}
            onClearFilters={() => {
              setTitleInput("");
              handlers.handleClearFilters();
            }}
            onUploadClick={() => setUploadDialogOpen(true)}
            hasActiveFilters={hasActiveFilters(filters)}
          />
        }
      />

      {/* Modal de Upload */}
      <MediaUploader
        open={uploadDialogOpen}
        onOpenChange={setUploadDialogOpen}
        onSuccess={handleUploadSuccess}
        multiple
      />
    </div>
  );
}
