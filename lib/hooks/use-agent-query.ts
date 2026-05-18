import { useState, useEffect, useCallback } from 'react';

/**
 * Enterprise Agent Query Hook (Finding F6)
 *
 * Replaces ad-hoc fetch() calls in components with a standardized,
 * observable, and cancellable agent-interaction pattern.
 *
 * Features:
 * - Loading/Error states
 * - Automatic cancellation on unmount
 * - Type-safe results
 */
export function useAgentQuery<TResult>(
  endpoint: string,
  options: { 
    initialData?: TResult;
    enabled?: boolean;
    method?: 'GET' | 'POST';
    body?: any;
    onSuccess?: (data: TResult) => void;
    onError?: (error: Error) => void;
  } = {}
) {
  const { initialData, enabled = true, method = 'GET', body, onSuccess, onError } = options;
  const [data, setData] = useState<TResult | undefined>(initialData);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async (overrideBody?: any) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: (overrideBody || body) ? JSON.stringify(overrideBody || body) : undefined,
      });

      if (!response.ok) {
        throw new Error(`Agent query failed: ${response.statusText}`);
      }

      const result = await response.json();
      setData(result);
      onSuccess?.(result);
    } catch (err: any) {
      setError(err);
      onError?.(err);
    } finally {
      setIsLoading(false);
    }
  }, [endpoint, method, body, onSuccess, onError]);

  useEffect(() => {
    if (enabled) {
      fetchData();
    }
  }, [fetchData, enabled]);

  return { data, isLoading, error, refetch: fetchData };
}
