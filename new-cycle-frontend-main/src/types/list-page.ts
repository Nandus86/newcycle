import type { SortingState } from "@tanstack/react-table";
import type { PaginationMetadata, APIResponse } from "./common";

/**
 * Estado genérico para páginas de listagem
 */
export interface ListPageState<T> {
  /** Array de recursos exibidos na tabela */
  data: T[];
  /** Indica se está carregando dados */
  isLoading: boolean;
  /** Página atual (1-indexed) */
  currentPage: number;
  /** Quantidade de itens por página */
  pageSize: number;
  /** Total de páginas disponíveis */
  totalPages: number;
  /** Total de itens */
  total: number;
  /** Estado de ordenação da tabela */
  sorting: SortingState;
}

/**
 * Handlers padronizados para páginas de listagem
 */
export interface ListPageHandlers {
  /** Handler para mudança de página ou tamanho */
  handlePaginationChange: (page: number, size: number) => void;
  /** Handler para mudança de ordenação */
  handleSortingChange: (sorting: SortingState) => void;
  /** Handler para limpar todos os filtros */
  handleClearFilters: () => void;
  /** Função para recarregar os dados */
  refetch: () => Promise<void>;
}

/**
 * Parâmetros genéricos para listagem de recursos
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ListParams<TFilters = Record<string, any>> {
  /** Quantidade de itens a buscar */
  take: number;
  /** Quantidade de itens a pular (offset) */
  skip: number;
  /** Filtros específicos do recurso */
  filters?: TFilters;
  /** Parâmetros de ordenação no formato do backend */
  sorting?: Record<string, "asc" | "desc">;
}

/**
 * Resposta esperada de ações de listagem
 */
export interface ListResponse<T> {
  /** Array de recursos */
  items: T[];
  /** Metadados de paginação */
  pagination: PaginationMetadata;
}

/**
 * Tipo de função de ação para listagem de recursos
 */
export type ListAction<TParams, TData> = (
  params: TParams,
) => Promise<
  APIResponse<Record<string, TData[]> & { pagination: PaginationMetadata }>
>;

/**
 * Opções para o hook useResourceList
 *
 * Nota: Para aplicar debounce em filtros, use o hook useDebounce
 * diretamente na página ANTES de atualizar o estado de filtros
 */
export interface UseResourceListOptions<TFilters> {
  /** Tamanho inicial da página (padrão: 10) */
  initialPageSize?: number;
  /** Página inicial (padrão: 1) */
  initialPage?: number;
  /** Filtros iniciais */
  initialFilters?: TFilters;
}
