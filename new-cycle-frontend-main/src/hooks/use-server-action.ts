import { useState, useCallback } from "react";
import type { APIResponse } from "@/types/common";
import { toast } from "sonner";

interface UseServerActionOptions<TData> {
  onSuccess?: (data: TData | undefined) => void;
  onError?: (error: string) => void;
  successMessage?: string;
  errorMessage?: string;
}

export function useServerAction<TInput, TData>(
  action: (input: TInput) => Promise<APIResponse<TData>>,
  options?: UseServerActionOptions<TData>,
) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TData | null>(null);

  const execute = useCallback(
    async (input: TInput) => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await action(input);

        if (result.success) {
          // Set data only if it exists (delete operations return null)
          if (result.data !== null && result.data !== undefined) {
            setData(result.data);
          }

          // Show success toast (green styling from sonner.tsx)
          if (options?.successMessage || result.message) {
            toast.success(options?.successMessage || result.message);
          }

          // Call onSuccess callback always on success (even for delete operations)
          // This ensures refetch happens after delete operations that return null data
          options?.onSuccess?.(result.data);

          return result;
        } else {
          const errorMsg =
            result.message || options?.errorMessage || "Erro na operação";
          setError(errorMsg);

          toast.error(errorMsg);

          options?.onError?.(errorMsg);
          return result;
        }
      } catch (err) {
        const errorMsg = options?.errorMessage || "Erro inesperado";
        setError(errorMsg);

        toast.error(errorMsg);

        options?.onError?.(errorMsg);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [action, options],
  );

  const reset = useCallback(() => {
    setError(null);
    setData(null);
  }, []);

  return {
    execute,
    isLoading,
    error,
    data,
    reset,
  };
}
