"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Typography } from "@/components/ui/typography";
import { ProductCard } from "@/components/public/product-card";
import {
  listProductsAction,
  type ListProductsInput,
} from "@/app/actions/products";
import { useResourceList } from "@/hooks/use-resource-list";
import type { Product } from "@/types/product";
import { PackageOpen } from "lucide-react";
import { ProductSkeleton } from "@/components/public/product-skeleton";
import { PaginationControls } from "@/components/public/pagination-controls";

interface CategoryProductsListProps {
  categoryId: string;
  categoryName: string;
  pageSize?: number;
  initialPage?: number;
}

interface CategoryProductFilters {
  categoryId: string;
  status: "PUBLISHED";
}

export function CategoryProductsList({
  categoryId,
  categoryName,
  pageSize = 6,
  initialPage = 1,
}: CategoryProductsListProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const normalizedInitialPage =
    Number.isFinite(initialPage) && initialPage > 0
      ? Math.floor(initialPage)
      : 1;
  const {
    data: products,
    isLoading,
    pagination,
    filters,
    handlers,
  } = useResourceList<Product, CategoryProductFilters, ListProductsInput>(
    listProductsAction,
    {
      initialPageSize: pageSize,
      initialPage: normalizedInitialPage,
      initialFilters: {
        categoryId,
        status: "PUBLISHED",
      },
    },
  );

  const { handlePaginationChange, handleFilterChange } = handlers;

  useEffect(() => {
    if (filters.categoryId !== categoryId) {
      handleFilterChange("categoryId", categoryId);
    }
  }, [categoryId, filters.categoryId, handleFilterChange]);

  const handlePreviousPage = () => {
    if (pagination.currentPage > 1) {
      handlePaginationChange(pagination.currentPage - 1, pagination.pageSize);
    }
  };

  const handleNextPage = () => {
    if (pagination.currentPage < pagination.totalPages) {
      handlePaginationChange(pagination.currentPage + 1, pagination.pageSize);
    }
  };

  const canGoPrev = pagination.currentPage > 1;
  const canGoNext = pagination.currentPage < pagination.totalPages;
  const hasProducts = products.length > 0;

  useEffect(() => {
    const desiredPage =
      pagination.currentPage > 1 ? String(pagination.currentPage) : null;
    const currentPageParam = searchParams.get("page");

    if (
      desiredPage === currentPageParam ||
      (!desiredPage && !currentPageParam)
    ) {
      return;
    }

    const nextSearchParams = new URLSearchParams(searchParams);

    if (desiredPage) {
      nextSearchParams.set("page", desiredPage);
    } else {
      nextSearchParams.delete("page");
    }

    const search = nextSearchParams.toString();
    const url = search ? `${pathname}?${search}` : pathname;
    router.replace(url, { scroll: false });
  }, [pagination.currentPage, pathname, router, searchParams]);

  return (
    <div className="flex flex-1 flex-col gap-8">
      <div
        aria-live="polite"
        aria-busy={isLoading}
        aria-label={`Produtos da categoria ${categoryName}`}
      >
        {isLoading ? (
          <ProductSkeleton items={pageSize} className="lg:grid-cols-3" />
        ) : hasProducts ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                titleHierarchy="h2"
              />
            ))}
          </div>
        ) : (
          <EmptyCategoryState categoryName={categoryName} />
        )}
      </div>

      {hasProducts && (
        <PaginationControls
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          canGoPrevious={canGoPrev}
          canGoNext={canGoNext}
          onPrevious={handlePreviousPage}
          onNext={handleNextPage}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}

function EmptyCategoryState({ categoryName }: { categoryName: string }) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed bg-zinc-50 p-12 text-center">
      <PackageOpen className="size-10 text-zinc-400" />
      <Typography variant="h2" className="text-zinc-700">
        Nenhum produto em {categoryName}
      </Typography>
      <Typography variant="p" className="text-zinc-500">
        Ainda não temos itens publicados para esta categoria. Volte em breve ou
        explore outras seções.
      </Typography>
    </div>
  );
}
