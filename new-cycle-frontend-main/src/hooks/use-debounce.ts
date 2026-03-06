import { useEffect, useState } from "react";

/**
 * Hook que aplica debounce em um valor
 *
 * @param value - O valor a ser debounced
 * @param delay - Tempo de delay em milissegundos (padrão: 500ms)
 * @returns O valor debounced
 *
 * @example
 * const [searchTerm, setSearchTerm] = useState("");
 * const debouncedSearchTerm = useDebounce(searchTerm, 500);
 *
 * // debouncedSearchTerm só atualiza 500ms após o usuário parar de digitar
 */
export function useDebounce<T>(value: T, delay: number = 500): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    // Cria um timer que atualiza o valor debounced após o delay
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Cleanup: cancela o timer se o valor mudar antes do delay acabar
    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
