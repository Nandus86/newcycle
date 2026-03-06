import type { SortingState } from "@tanstack/react-table";
import { convertSortingToBackendFormat } from "./utils";

/**
 * Cria os parâmetros de listagem combinando paginação, filtros e sorting
 *
 * Ignora filtros com valores vazios ("", null, undefined) ou valores especiais ("all")
 *
 * @param page - Página atual (1-indexed)
 * @param pageSize - Quantidade de itens por página
 * @param filters - Objeto com filtros específicos do recurso
 * @param sorting - Estado de ordenação do tanstack-table
 * @returns Objeto de parâmetros pronto para ser passado para a action
 *
 * @example
 * const params = createListParams(1, 10, { name: "test", type: "all" }, sorting);
 * // { take: 10, skip: 0, name: "test", orderByName: "asc" }
 * // Note que "type: all" foi omitido
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createListParams<TFilters extends Record<string, any>>(
  page: number,
  pageSize: number,
  filters: TFilters,
  sorting: SortingState,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Record<string, any> {
  const sortingParams = convertSortingToBackendFormat(sorting);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const params: Record<string, any> = {
    take: pageSize,
    skip: (page - 1) * pageSize,
  };

  // Adiciona filtros apenas se tiverem valor
  // Ignora valores vazios e valores especiais como "all"
  Object.entries(filters).forEach(([key, value]) => {
    if (
      value !== null &&
      value !== undefined &&
      value !== "" &&
      value !== "all"
    ) {
      params[key] = value;
    }
  });

  // Adiciona parâmetros de sorting
  Object.assign(params, sortingParams);

  return params;
}

/**
 * Mescla filtros com paginação e sorting em um único objeto de parâmetros
 *
 * @param filters - Filtros do recurso
 * @param pagination - Objeto com skip e take
 * @param sorting - Parâmetros de sorting já convertidos para formato do backend
 * @returns Objeto combinado com todos os parâmetros
 *
 * @example
 * const params = mergeFiltersWithPagination(
 *   { name: "test" },
 *   { skip: 0, take: 10 },
 *   { orderByName: "asc" }
 * );
 * // { skip: 0, take: 10, name: "test", orderByName: "asc" }
 */
export function mergeFiltersWithPagination<
  TFilters extends Record<string, any>, // eslint-disable-line @typescript-eslint/no-explicit-any
>(
  filters: TFilters,
  pagination: { skip: number; take: number },
  sorting: Record<string, "asc" | "desc">,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Record<string, any> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const params: Record<string, any> = { ...pagination };

  // Adiciona filtros apenas se tiverem valor
  // Ignora valores vazios e valores especiais como "all"
  Object.entries(filters).forEach(([key, value]) => {
    if (
      value !== null &&
      value !== undefined &&
      value !== "" &&
      value !== "all"
    ) {
      params[key] = value;
    }
  });

  // Adiciona sorting
  Object.assign(params, sorting);

  return params;
}

/**
 * Verifica se há algum filtro ativo (não vazio)
 *
 * Considera valores vazios ("", null, undefined) e valores especiais ("all") como inativos
 *
 * @param filters - Objeto com filtros
 * @returns true se há pelo menos um filtro com valor
 *
 * @example
 * hasActiveFilters({ name: "test", status: "" }) // true
 * hasActiveFilters({ name: "", type: "all" }) // false
 * hasActiveFilters({ name: "test", type: "all" }) // true
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function hasActiveFilters<TFilters extends Record<string, any>>(
  filters: TFilters,
): boolean {
  return Object.values(filters).some(
    (value) =>
      value !== null && value !== undefined && value !== "" && value !== "all",
  );
}

/**
 * Limpa todos os filtros, retornando um novo objeto com valores vazios
 *
 * @param filters - Objeto com filtros atuais
 * @returns Novo objeto com todos os valores como string vazia
 *
 * @example
 * const cleared = clearAllFilters({ name: "test", status: "active" });
 * // { name: "", status: "" }
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function clearAllFilters<TFilters extends Record<string, any>>(
  filters: TFilters,
): TFilters {
  const cleared = {} as TFilters;

  Object.keys(filters).forEach((key) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    cleared[key as keyof TFilters] = "" as any;
  });

  return cleared;
}

/**
 * Extrai o nome da chave de recursos de uma resposta de listagem
 *
 * @param response - Response data da API
 * @returns Nome da chave que contém o array de recursos (ex: "products", "posts")
 *
 * @example
 * getResourcesKey({ products: [], pagination: {...} }) // "products"
 * getResourcesKey({ posts: [], pagination: {...} }) // "posts"
 */
export function getResourcesKey(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  response: Record<string, any>,
): string | undefined {
  // Procura por chaves que sejam arrays (exceto "pagination")
  const keys = Object.keys(response).filter(
    (key) => key !== "pagination" && Array.isArray(response[key]),
  );

  return keys[0];
}
