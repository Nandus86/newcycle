"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/public/product-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { listProductsAction, ListProductsInput } from "@/app/actions/products";
import { listCategoriesAction } from "@/app/actions/categories";
import { useResourceList } from "@/hooks/use-resource-list";
import { useDebounce } from "@/hooks/use-debounce";
import type { Product } from "@/types/product";
import type { ProductCategory } from "@/types/category";
import { Typography } from "@/components/ui/typography";
import { ProductSkeleton } from "@/components/public/product-skeleton";
import { PaginationControls } from "@/components/public/pagination-controls";

interface ProductFiltersWithStatus {
  name: string;
  categoryId: string;
  status: "PUBLISHED";
}

interface ProductsPageClientProps {
  initialPage?: number;
}

export function ProductsPageClient({
  initialPage = 1,
}: ProductsPageClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [nameInput, setNameInput] = React.useState("");
  const [categories, setCategories] = React.useState<ProductCategory[]>([]);
  const [loadingCategories, setLoadingCategories] = React.useState(true);

  const debouncedName = useDebounce(nameInput, 500);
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
  } = useResourceList<Product, ProductFiltersWithStatus, ListProductsInput>(
    listProductsAction,
    {
      initialPageSize: 4,
      initialPage: normalizedInitialPage,
      initialFilters: {
        name: "",
        categoryId: "",
        status: "PUBLISHED",
      },
    },
  );

  React.useEffect(() => {
    async function fetchCategories() {
      setLoadingCategories(true);
      const response = await listCategoriesAction({ orderByName: "asc" });
      if (response.success && response.data?.productCategories) {
        setCategories(response.data.productCategories);
      }
      setLoadingCategories(false);
    }
    fetchCategories();
  }, []);

  React.useEffect(() => {
    handlers.handleFilterChange("name", debouncedName);
  }, [debouncedName]);

  const handlePreviousPage = () => {
    if (pagination.currentPage > 1) {
      handlers.handlePaginationChange(
        pagination.currentPage - 1,
        pagination.pageSize,
      );
    }
  };

  const handleNextPage = () => {
    if (pagination.currentPage < pagination.totalPages) {
      handlers.handlePaginationChange(
        pagination.currentPage + 1,
        pagination.pageSize,
      );
    }
  };

  const canGoPrev = pagination.currentPage > 1;
  const canGoNext = pagination.currentPage < pagination.totalPages;

  React.useEffect(() => {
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
    <div className="p-6">
      <Card
        title="Equipamentos Profissionais Para Fisioterapia"
        badge="Catálogo"
        titleVariant="h1"
      >
        <Typography
          variant="p"
          className="mx-auto mt-4 max-w-2xl text-center text-white lg:!text-lg"
        >
          Explore nossa linha completa de equipamentos de reabilitação.
          Tecnologia de ponta para potencializar seus resultados clínicos com
          qualidade!
        </Typography>
      </Card>

      <section className="container-ryu flex flex-col gap-8 py-16 lg:flex-row lg:py-32">
        <aside className="w-full shrink-0 lg:w-64">
          <div className="flex flex-col gap-6 rounded-2xl border bg-white p-6">
            <Typography variant="h3" className="text-base! font-semibold">
              Filtros
            </Typography>

            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Pesquisar:</Label>
              <Input
                id="name"
                placeholder="Pesquise por nome..."
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="categories">Categorias:</Label>
              <Select
                value={filters.categoryId || ""}
                onValueChange={(value) =>
                  handlers.handleFilterChange("categoryId", value)
                }
                disabled={loadingCategories}
              >
                <SelectTrigger id="categories" className="w-full">
                  <SelectValue placeholder="Todas as categorias" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {(filters.name || filters.categoryId) && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  setNameInput("");
                  handlers.handleClearFilters();
                }}
              >
                Limpar filtros
              </Button>
            )}
          </div>
        </aside>

        <div className="flex flex-1 flex-col gap-8">
          <div aria-live="polite" aria-busy={isLoading}>
            {isLoading ? (
              <ProductSkeleton />
            ) : products.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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
              <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed bg-zinc-50 p-12">
                <Typography variant="h2" className="text-center text-zinc-600">
                  Nenhum produto encontrado
                </Typography>
                <Typography variant="p" className="text-center text-zinc-500">
                  Tente ajustar os filtros para encontrar o que procura
                </Typography>
              </div>
            )}
          </div>

          {products.length > 0 && (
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
      </section>
    </div>
  );
}
