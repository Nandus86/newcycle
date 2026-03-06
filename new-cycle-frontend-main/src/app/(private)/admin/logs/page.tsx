"use client";

import * as React from "react";
import {
  listAuditLogsAction,
  type ListAuditLogsInput,
} from "@/app/actions/logs";
import { DataTable } from "@/components/admin/data-table";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { useResourceList } from "@/hooks/use-resource-list";
import { hasActiveFilters } from "@/lib/list-page-utils";
import { useDebounce } from "@/hooks/use-debounce";
import type { AuditLog } from "@/types/log";
import { AuditLogToolbar } from "./log-toolbar";
import { columns } from "./columns";

interface AuditLogFilters {
  resourceType: string;
  action: string;
  resourceId: string;
  userId: string;
}

const isValidUuid = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value.trim(),
  );

export default function AuditLogsPage() {
  const [resourceIdInput, setResourceIdInput] = React.useState("");
  const [userIdInput, setUserIdInput] = React.useState("");

  const debouncedResourceId = useDebounce(resourceIdInput, 400);
  const debouncedUserId = useDebounce(userIdInput, 400);

  const initialFilters = React.useMemo(
    () => ({
      resourceType: "",
      action: "",
      resourceId: "",
      userId: "",
    }),
    [],
  );

  const {
    data: logs,
    isLoading,
    pagination,
    filters,
    handlers,
  } = useResourceList<AuditLog, AuditLogFilters, ListAuditLogsInput>(
    listAuditLogsAction,
    {
      initialPageSize: 20,
      initialFilters,
    },
  );

  const { handleFilterChange, handlePaginationChange, handleClearFilters } =
    handlers;

  React.useEffect(() => {
    handleFilterChange("resourceId", debouncedResourceId.trim());
  }, [debouncedResourceId, handleFilterChange]);

  React.useEffect(() => {
    if (!debouncedUserId) {
      handleFilterChange("userId", "");
      return;
    }

    handleFilterChange(
      "userId",
      isValidUuid(debouncedUserId) ? debouncedUserId.trim() : "",
    );
  }, [debouncedUserId, handleFilterChange]);

  return (
    <div className="flex flex-1 flex-col gap-12">
      <Card>
        <Breadcrumb
          variant="light"
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Auditoria" },
          ]}
          className="mb-6"
        />
        <Typography variant="h1" className="text-white">
          Logs de auditoria
        </Typography>
        <div className="mt-4">
          <Typography variant="p" className="text-zinc-50">
            Visualize ações registradas no painel e acompanhe quem mudou o quê.
          </Typography>
        </div>
      </Card>

      <DataTable
        columns={columns}
        data={logs}
        pageSize={pagination.pageSize}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        total={pagination.total}
        onPaginationChange={handlePaginationChange}
        isLoading={isLoading}
        toolbar={
          <AuditLogToolbar
            resourceType={filters.resourceType}
            action={filters.action}
            resourceId={resourceIdInput}
            userId={userIdInput}
            onResourceTypeChange={(value) =>
              handleFilterChange("resourceType", value)
            }
            onActionChange={(value) => handleFilterChange("action", value)}
            onResourceIdChange={setResourceIdInput}
            onUserIdChange={setUserIdInput}
            onClearFilters={() => {
              setResourceIdInput("");
              setUserIdInput("");
              handleClearFilters();
            }}
            hasActiveFilters={hasActiveFilters(filters)}
            userIdHasError={Boolean(
              userIdInput && !isValidUuid(userIdInput.trim()),
            )}
          />
        }
      />
    </div>
  );
}
