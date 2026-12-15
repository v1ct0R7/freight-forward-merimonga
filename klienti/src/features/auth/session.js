/**
 * All session access goes through this file. Today the backend sets an HttpOnly,
 * Secure, SameSite cookie, so the browser never sees a token. If the backend only
 * returns a token, change this file alone (keep it in memory, never in storage).
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useDraftStore } from '@/features/shipment/draftStore'

export const SESSION_KEY = ['session']

// The API client (axios) loads in its own chunk so it stays out of the first render.
const loadApi = () => import('@/lib/api')

async function fetchSession() {
  try {
    const api = await loadApi()
    const r = await api.me()
    return r.user ?? null
  } catch (e) {
    if (e.status === 401) return null
    throw e
  }
}

export function useSession() {
  const q = useQuery({ queryKey: SESSION_KEY, queryFn: fetchSession, staleTime: 5 * 60_000, retry: false })
  return { user: q.data ?? null, isLoading: q.isLoading, isError: q.isError, error: q.error, refetch: q.refetch }
}

export function useLogin() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ email, password, remember }) => (await loadApi()).login({ email, password, remember }),
    onSuccess: (r) => qc.setQueryData(SESSION_KEY, r.user),
  })
}

export function useRegister() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (body) => (await loadApi()).register(body),
    onSuccess: (r) => { if (r.user) qc.setQueryData(SESSION_KEY, r.user) },
  })
}

export function useLogout() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async () => (await loadApi()).logout().catch(() => null),
    onSettled: () => {
      useDraftStore.getState().clearAll()
      qc.clear()
      qc.setQueryData(SESSION_KEY, null)
    },
  })
}

/** Only internal paths are allowed as a return target after login. */
export function safeNext(next) {
  if (typeof next !== 'string') return null
  if (!next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return null
  if (/^\/(hyr|regjistrohu|rivendos-fjalekalimin)(\/|$|\?)/.test(next)) return null
  return next
}
