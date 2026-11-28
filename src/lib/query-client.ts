import { QueryClient } from '@tanstack/react-query';

import { isAppApiError } from '@/types/api.types';

/**
 * Shared TanStack Query client.
 * - Queries retry selectively only on retryable network/timeout/5xx errors.
 * - Mutations never auto-retry to avoid accidental duplicate submissions.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        gcTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          if (failureCount >= 2) {
            return false;
          }
          if (isAppApiError(error)) {
            return error.retryable;
          }
          return false;
        },
      },
      mutations: {
        retry: false,
      },
    },
  });
}

export const queryClient = createQueryClient();

