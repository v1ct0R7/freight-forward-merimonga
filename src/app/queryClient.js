import { QueryClient } from '@tanstack/react-query'

/** Retry only GET requests (queries). Mutations never retry. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (count, error) => {
        if (error?.status && error.status < 500 && error.status !== 0) return false
        return count < 2
      },
    },
    mutations: { retry: false },
  },
})
