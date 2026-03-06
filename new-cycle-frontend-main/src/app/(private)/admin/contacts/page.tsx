"use client";

import * as React from "react";
import { listContactsAction, ListContactsInput } from "@/app/actions/contacts";
import { DataTable } from "@/components/admin/data-table";
import { useResourceList } from "@/hooks/use-resource-list";
import { useDebounce } from "@/hooks/use-debounce";
import { hasActiveFilters } from "@/lib/list-page-utils";
import type { Contact } from "@/types/contact";
import { createColumns } from "./columns";
import { ContactToolbar } from "./contact-toolbar";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";

// Tipos dos filtros da página
interface ContactFilters {
  name: string;
}

export default function ListContactsPage() {
  // Estado local para o input (sem debounce)
  const [nameInput, setNameInput] = React.useState("");

  // Aplica debounce no input de nome
  const debouncedName = useDebounce(nameInput, 500);

  // Hook useResourceList encapsula toda lógica de paginação, sorting e filtros
  const {
    data: contacts,
    isLoading,
    pagination,
    sorting,
    filters,
    handlers,
  } = useResourceList<Contact, ContactFilters, ListContactsInput>(
    listContactsAction,
    {
      initialPageSize: 10,
      initialFilters: { name: "" },
    },
  );

  // Atualiza o filtro quando o debounced value mudar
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
            { label: "Contatos" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Contatos
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Gerencie os contatos recebidos através do formulário do site
          </Typography>
        </div>
      </Card>
      <DataTable
        columns={columns}
        data={contacts}
        pageSize={pagination.pageSize}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        total={pagination.total}
        onPaginationChange={handlers.handlePaginationChange}
        onSortingChange={handlers.handleSortingChange}
        sorting={sorting}
        isLoading={isLoading}
        toolbar={
          <ContactToolbar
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
