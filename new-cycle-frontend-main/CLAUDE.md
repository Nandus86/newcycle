# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Next.js 15 full-stack application for New Cycle Reabilitação with separate public and private (admin) sections. Uses React 19, TypeScript, Tailwind CSS 4, and shadcn/ui components.

## Development Commands

```bash
# Development server
npm run dev

# Production build
npm run build

# Start production server
npm start

# Linting
npm run lint
npm run lint:fix
```

## Architecture

### Route Organization

The app uses Next.js App Router with route groups:

- `src/app/(public)/` - Public-facing website routes
  - `(home)/` - Homepage
  - `ryu/` - Login page
- `src/app/(private)/` - Admin panel routes (requires authentication)
  - Protected by middleware
  - Custom layout with sidebar navigation
  - Admin pages live under `/admin/*`

### Middleware & Authentication

Authentication is handled via JWT stored in `auth_token` cookie:

- `src/middleware.ts` - Protects `/admin/*` routes and `/ryu`
- JWT validation and expiration checking
- Automatic redirect to `/` on invalid/expired tokens
- Login route is `/ryu`

### Server Actions Pattern

All data mutations use Next.js Server Actions located in `src/app/actions/`:

```
actions/
├── auth/
├── categories/
├── contacts/
├── media/
├── posts/
├── products/
├── quotes/
├── specifications/
└── users/
```

Each resource has dedicated actions: `create-*.ts`, `update-*.ts`, `delete-*.ts`, `list-*.ts`, `get-*.ts`

Actions follow this pattern:
1. Validate input with Zod schemas
2. Use authenticated HTTP client from `@/lib/api/http-client`
3. Handle errors via `handleActionError` from `@/lib/api/errors`
4. Return `APIResponse<T>` type
5. Call `revalidatePath()` after mutations

### HTTP Client Architecture

Custom HTTP client in `src/lib/api/http-client.ts` supports three auth modes:

- **User authentication**: `createAuthenticatedClient()` - Uses user's JWT from cookies
- **Server authentication**: `createServerClient()` - Uses `SERVER_TOKEN` from env
- **Public**: `createPublicClient()` - No authentication

Features:
- Automatic retry logic for retryable errors (408, 429, 5xx)
- Timeout handling (default 10s)
- FormData support for file uploads
- Automatic 401 handling (clears token, redirects to `/`)
- Convenience methods: `get`, `post`, `put`, `patch`, `del`, `getBlob`, `getText`

### Error Handling

Structured error handling in `src/lib/api/errors.ts`:

- `HTTPError` - HTTP response errors with status codes and retryability
- `TimeoutError` - Request timeouts
- `NetworkError` - Network connectivity issues
- `formatError()` - Unified error formatting for Server Actions
- `handleActionError()` - Returns `APIResponse<never>` with error details

### Environment Variables

Two environment schemas:

- `src/lib/env.server.ts` - Server-only env vars (validated with Zod)
  - `NODE_ENV`
  - `SERVER_TOKEN`
  - `BACKEND_ENDPOINT`
- `src/lib/env.client.ts` - Client-safe env vars

Required `.env` variables:
```
SERVER_TOKEN=<backend-api-token>
BACKEND_ENDPOINT=<backend-url>
```

### TypeScript Configuration

- Path aliases: `@/*` → `./src/*`, `@lib` → `./src/lib/*`
- Strict mode enabled
- Target: ES2017

### UI Components

Uses shadcn/ui (New York style) with Tailwind CSS 4:
- Components in `src/components/ui/`
- Configured via `components.json`
- Lucide icons
- Custom components in `src/components/layout/` and `src/components/sections/`

### Type Definitions

Centralized types in `src/types/`:
- `common.ts` - `APIResponse<T>`, status enums
- `product.ts`, `post.ts`, `category.ts`, etc. - Domain models

All types mirror backend API structure.

## Key Patterns

### Creating List Pages (Resource Management)

All admin list pages follow a standardized pattern using the `useResourceList` hook:

**Architecture Overview:**
- `src/hooks/use-resource-list.ts` - Generic hook encapsulating pagination, sorting, filtering, and data fetching
- `src/types/list-page.ts` - Generic TypeScript types for list pages
- `src/lib/list-page-utils.ts` - Helper utilities for list operations

**Pattern for Creating a New List Page:**

```tsx
"use client";

import * as React from "react";
import { listResourceAction, ListResourceInput } from "@/app/actions/resources";
import { DataTable } from "@/components/admin/data-table";
import { useResourceList } from "@/hooks/use-resource-list";
import { useDebounce } from "@/hooks/use-debounce";
import { hasActiveFilters } from "@/lib/list-page-utils";
import type { Resource } from "@/types/resource";
import { createColumns } from "./columns";
import { ResourceToolbar } from "./resource-toolbar";

// Define filter types for the page
interface ResourceFilters {
  name: string;
  status: string;
  // ... other filters
}

export default function ListResourcePage() {
  // For text inputs with debounce
  const [nameInput, setNameInput] = React.useState("");
  const debouncedName = useDebounce(nameInput, 500);

  // useResourceList hook handles all pagination, sorting, and filtering logic
  const {
    data: resources,
    isLoading,
    pagination,
    sorting,
    filters,
    handlers,
  } = useResourceList<Resource, ResourceFilters, ListResourceInput>(
    listResourceAction,
    {
      initialPageSize: 10,
      initialFilters: {
        name: "",
        status: "",
      },
    }
  );

  // Apply debounced value to filter
  React.useEffect(() => {
    handlers.handleFilterChange("name", debouncedName);
  }, [debouncedName]);

  // Create columns with refresh callback
  const columns = React.useMemo(
    () => createColumns(handlers.refetch),
    [handlers.refetch]
  );

  return (
    <DataTable
      columns={columns}
      data={resources}
      pageSize={pagination.pageSize}
      currentPage={pagination.currentPage}
      totalPages={pagination.totalPages}
      total={pagination.total}
      onPaginationChange={handlers.handlePaginationChange}
      onSortingChange={handlers.handleSortingChange}
      sorting={sorting}
      isLoading={isLoading}
      toolbar={
        <ResourceToolbar
          nameFilter={nameInput}
          statusFilter={filters.status}
          onNameChange={setNameInput}
          onStatusChange={(value) => handlers.handleFilterChange("status", value)}
          onClearFilters={() => {
            setNameInput("");
            handlers.handleClearFilters();
          }}
          hasActiveFilters={hasActiveFilters(filters)}
        />
      }
    />
  );
}
```

**Key Points:**
1. **Debounce Pattern**: Apply `useDebounce` manually in the page for text inputs (not in the hook)
2. **Filter Management**: Text inputs use local state + debounce; dropdowns update filters directly
3. **Type Safety**: Use generic types `<Resource, Filters, InputType>` for full type inference
4. **Handler Stability**: The hook uses `useMemo` and `useCallback` to prevent infinite loops
5. **Refetch**: Use `handlers.refetch()` to manually reload data (e.g., after mutations)

**Migrated Pages:**
- `src/app/(private)/admin/categories/page.tsx`
- `src/app/(private)/admin/blog/page.tsx`
- `src/app/(private)/admin/contacts/page.tsx`
- `src/app/(private)/admin/banners/page.tsx`
- `src/app/(private)/admin/products/page.tsx`
- `src/app/(private)/admin/quotes/page.tsx`
- `src/app/(private)/admin/medias/page.tsx`

### Creating New Server Actions

1. Create file in `src/app/actions/<resource>/`
2. Add `"use server"` directive
3. Define Zod schema for validation
4. Use authenticated client
5. Handle errors with `handleActionError`
6. Export from `index.ts`

### Adding Protected Routes

1. Create route under `src/app/(private)/`
2. Middleware automatically protects it
3. Access user via `getCurrentUserAction()` in layout/page

### Working with the Backend API

Always use the HTTP client helpers:
- Import from `@/lib/api/http-client`
- Use typed responses with interfaces from `@/types/`
- Let the client handle auth headers and retries
- Backend endpoint configured via `BACKEND_ENDPOINT` env var
