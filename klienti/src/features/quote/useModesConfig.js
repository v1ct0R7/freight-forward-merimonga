import { useQuery } from '@tanstack/react-query'
import { getModesConfig } from '@/lib/api'
import { LOCAL_CONFIG } from './compute'

/** Chargeable rules, units and rates from GET /config/modes; local rules without rates until it answers. */
export function useModesConfig() {
  const q = useQuery({ queryKey: ['config', 'modes'], queryFn: getModesConfig, staleTime: 10 * 60_000 })
  const cfg = q.data ? { ...LOCAL_CONFIG, ...q.data } : LOCAL_CONFIG
  return { cfg, isLoading: q.isLoading, isError: q.isError }
}
