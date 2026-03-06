"use client";

import * as React from "react";
import { listPostsAction, ListPostsInput } from "@/app/actions/posts";
import { DataTable } from "@/components/admin/data-table";
import { useResourceList } from "@/hooks/use-resource-list";
import { useDebounce } from "@/hooks/use-debounce";
import { hasActiveFilters } from "@/lib/list-page-utils";
import type { Post } from "@/types/post";
import { createColumns } from "./columns";
import { BlogToolbar } from "./blog-toolbar";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

// Tipos dos filtros da página
interface BlogFilters {
  title: string;
}

export default function ListBlogPage() {
  // Estado local para o input (sem debounce)
  const [titleInput, setTitleInput] = React.useState("");

  // Aplica debounce no input de título
  const debouncedTitle = useDebounce(titleInput, 500);

  // Hook useResourceList encapsula toda lógica de paginação, sorting e filtros
  const {
    data: posts,
    isLoading,
    pagination,
    sorting,
    filters,
    handlers,
  } = useResourceList<Post, BlogFilters, ListPostsInput>(listPostsAction, {
    initialPageSize: 10,
    initialFilters: { title: "" },
  });

  // Atualiza o filtro quando o debounced value mudar
  React.useEffect(() => {
    handlers.handleFilterChange("title", debouncedTitle);
  }, [debouncedTitle]);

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
          items={[{ label: "Dashboard", href: "/admin" }, { label: "Blog" }]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Blog
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Gerencie os posts do seu blog
          </Typography>
        </div>
      </Card>
      <DataTable
        columns={columns}
        data={posts}
        pageSize={pagination.pageSize}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        total={pagination.total}
        onPaginationChange={handlers.handlePaginationChange}
        onSortingChange={handlers.handleSortingChange}
        sorting={sorting}
        isLoading={isLoading}
        toolbar={
          <BlogToolbar
            titleFilter={titleInput}
            onTitleChange={setTitleInput}
            onClearFilters={() => {
              setTitleInput("");
              handlers.handleClearFilters();
            }}
            hasActiveFilters={hasActiveFilters(filters)}
            onCreatePost="/admin/blog/create"
          />
        }
      />
    </div>
  );
}
