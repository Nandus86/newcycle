"use client";

import { useState, useCallback, useEffect, useMemo } from "react";
import { toast } from "sonner";
import type { SortingState } from "@tanstack/react-table";
import type { APIResponse } from "@/types/common";
import type { ListPageState, UseResourceListOptions } from "@/types/list-page";
import { createListParams, getResourcesKey } from "@/lib/list-page-utils";

/**
 * Hook genérico para gerenciar state e lógica de páginas de listagem de recursos
 *
 * Encapsula toda a lógica comum de:
 * - Paginação (página atual, tamanho, total)
 * - Loading state
 * - Sorting/Ordenação
 * - Filtros com debounce opcional
 * - Fetching de dados
 * - Handlers padronizados
 *
 * @template TResource - Tipo do recurso (ex: Product, Post, Category)
 * @template TFilters - Tipo dos filtros específicos (ex: { name?: string, status?: string })
 * @template TParams - Tipo dos parâmetros da action (ex: ListProductsInput)
 *
 * @param listAction - Server action que busca os recursos
 * @param options - Configurações opcionais (pageSize inicial, filtros iniciais)
 *
 * @returns Estado e handlers para gerenciar a listagem
 *
 * @example
 * ```tsx
 * // Em uma page de listagem de categories
 * // Para debounce, aplique useDebounce nos filtros na página
 * const {
 *   data: categories,
 *   isLoading,
 *   pagination,
 *   sorting,
 *   filters,
 *   handlers,
 * } = useResourceList<ProductCategory, { name: string }, ListCategoriesInput>(
 *   listCategoriesAction,
 *   {
 *     initialPageSize: 10,
 *     initialFilters: { name: "" },
 *   }
 * );
 *
 * // Uso com debounce manual (na página):
 * const [localName, setLocalName] = useState("");
 * const debouncedName = useDebounce(localName, 500);
 *
 * useEffect(() => {
 *   handlers.handleFilterChange("name", debouncedName);
 * }, [debouncedName]);
 * ```
 */
export function useResourceList<
  TResource,
  TFilters extends Record<string, any>, // eslint-disable-line @typescript-eslint/no-explicit-any
  TParams = Record<string, any>, // eslint-disable-line @typescript-eslint/no-explicit-any
  TResponse = any, // eslint-disable-line @typescript-eslint/no-explicit-any
>(
  listAction: (params: TParams) => Promise<APIResponse<TResponse>>,
  options?: UseResourceListOptions<TFilters>,
) {
  const {
    initialPageSize = 10,
    initialFilters = {} as TFilters,
    initialPage = 1,
  } = options || {};

  const normalizedInitialPage =
    Number.isFinite(initialPage) && initialPage > 0
      ? Math.floor(initialPage)
      : 1;

  // Estados de paginação e loading
  const [data, setData] = useState<TResource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(normalizedInitialPage);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);

  // Estado de sorting
  const [sorting, setSorting] = useState<SortingState>([]);

  // Estado de filtros
  const [filters, setFilters] = useState<TFilters>(initialFilters);

  // Nota: Debounce deve ser aplicado ANTES de passar os filtros para este hook
  // Não podemos aplicar debounce dinamicamente aqui pois viola as regras de hooks
  const filtersToUse = filters;

  /**
   * Busca os dados da API
   */
  const fetchData = useCallback(async () => {
    setIsLoading(true);

    try {
      // Cria parâmetros combinando paginação, filtros e sorting
      const params = createListParams(
        currentPage,
        pageSize,
        filtersToUse,
        sorting,
      ) as TParams;

      const response = await listAction(params);

      if (response.success && response.data) {
        // Extrai a chave do array de recursos (ex: "products", "posts", etc)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const responseData = response.data as any;
        const resourceKey = getResourcesKey(responseData);

        if (
          resourceKey &&
          responseData[resourceKey] &&
          responseData.pagination
        ) {
          setData(responseData[resourceKey] as TResource[]);
          setTotalPages(responseData.pagination.totalPages);
          setTotal(responseData.pagination.total);
        } else {
          console.error("Nenhuma chave de recursos encontrada na resposta");
          setData([]);
          setTotalPages(0);
          setTotal(0);
        }
      } else {
        console.error("Erro ao carregar recursos:", response);
        toast.error(response.message || "Erro ao carregar recursos");
        setData([]);
        setTotalPages(0);
        setTotal(0);
      }
    } catch (error) {
      console.error("Erro inesperado ao carregar recursos:", error);
      toast.error("Erro inesperado ao carregar recursos");
      setData([]);
      setTotalPages(0);
      setTotal(0);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, filtersToUse, sorting, listAction]);

  // Busca dados quando dependências mudam
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /**
   * Handler para mudança de paginação
   */
  const handlePaginationChange = useCallback((page: number, size: number) => {
    setCurrentPage(page);
    setPageSize(size);
  }, []);

  /**
   * Handler para mudança de sorting
   * Reseta para página 1 ao mudar ordenação
   */
  const handleSortingChange = useCallback((newSorting: SortingState) => {
    setSorting(newSorting);
    setCurrentPage(1);
  }, []);

  /**
   * Handler para mudança de um filtro específico
   * Reseta para página 1 ao filtrar
   */
  const handleFilterChange = useCallback(
    <K extends keyof TFilters>(key: K, value: TFilters[K]) => {
      let changed = false;
      setFilters((prev) => {
        if (prev[key] === value) {
          return prev;
        }
        changed = true;
        return { ...prev, [key]: value };
      });

      if (changed) {
        setCurrentPage(1);
      }
    },
    [],
  );

  /**
   * Handler para limpar todos os filtros
   * Reseta para página 1
   */
  const handleClearFilters = useCallback(() => {
    setFilters(initialFilters);
    setCurrentPage(1);
  }, [initialFilters]);

  /**
   * Função para recarregar os dados manualmente
   */
  const refetch = useCallback(async () => {
    await fetchData();
  }, [fetchData]);

  // Estado da página no formato ListPageState (usa useMemo para estabilidade)
  const state = useMemo<ListPageState<TResource>>(
    () => ({
      data,
      isLoading,
      currentPage,
      pageSize,
      totalPages,
      total,
      sorting,
    }),
    [data, isLoading, currentPage, pageSize, totalPages, total, sorting],
  );

  // Handlers no formato ListPageHandlers (usa useMemo para estabilidade)
  const handlers = useMemo(
    () => ({
      handlePaginationChange,
      handleSortingChange,
      handleClearFilters,
      handleFilterChange,
      refetch,
    }),
    [
      handlePaginationChange,
      handleSortingChange,
      handleClearFilters,
      handleFilterChange,
      refetch,
    ],
  );

  return {
    // Estado
    ...state,

    // Filtros
    filters,

    // Handlers
    handlers,

    // Aliases para facilitar uso (usa useMemo para estabilidade)
    pagination: useMemo(
      () => ({
        currentPage,
        pageSize,
        totalPages,
        total,
      }),
      [currentPage, pageSize, totalPages, total],
    ),
  };
}
