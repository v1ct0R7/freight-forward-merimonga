import { lazy, Suspense, useEffect, useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MapPin, Loader2 } from 'lucide-react'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/shadcn/popover'
import { Command, CommandEmpty, CommandGroup, CommandItem, CommandList } from '@/components/shadcn/command'
import { Input } from '@/components/shadcn/input'
import { geocode } from '@/lib/api'
import { mapboxToken } from '@/lib/mapbox'

const MapboxPlaceSearch = lazy(() => import('./MapboxPlaceSearch'))

/**
 * Place search. With a public Mapbox token it uses @mapbox/search-js-react (lazy chunk);
 * without one it falls back to the backend geocoder. The value is always
 * { id, label, city, country, lat, lng } chosen from results.
 */
export function PlaceSearch(props) {
  if (mapboxToken()) {
    return (
      <Suspense fallback={<Input disabled placeholder="…" />}>
        <MapboxPlaceSearch {...props} />
      </Suspense>
    )
  }
  return <FallbackPlaceSearch {...props} />
}

function FallbackPlaceSearch({ id, value, onChange, onBlur, invalid, describedBy, country, inputRef }) {
  const { t } = useTranslation()
  const [query, setQuery] = useState(value?.label ?? '')
  const [open, setOpen] = useState(false)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const listId = useId()

  // Keep the text in step with the chosen place (adjusting state during render, not in an effect).
  const [shownLabel, setShownLabel] = useState(value?.label)
  if (shownLabel !== value?.label) {
    setShownLabel(value?.label)
    setQuery(value?.label ?? '')
  }

  useEffect(() => {
    if (!open || query.trim().length < 2 || query === value?.label) return undefined
    let cancelled = false
    const timer = setTimeout(() => {
      setLoading(true)
      geocode(query.trim(), country)
        .then((r) => { if (!cancelled) { setResults(r.results ?? []); setFailed(false) } })
        .catch(() => { if (!cancelled) setFailed(true) })
        .finally(() => { if (!cancelled) setLoading(false) })
    }, 200)
    return () => { cancelled = true; clearTimeout(timer) }
  }, [query, open, country, value?.label])

  const listShown = open && query.trim().length >= 2 && query !== value?.label
  return (
    <Popover open={listShown} onOpenChange={setOpen}>
      <Command shouldFilter={false} className="overflow-visible bg-transparent">
        <PopoverAnchor asChild>
          <div className="relative">
            <MapPin aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-nardo-deep" />
            <Input
              ref={inputRef}
              id={id}
              role="combobox"
              aria-expanded={listShown}
              aria-controls={listShown ? listId : undefined}
              aria-autocomplete="list"
              aria-invalid={invalid || undefined}
              aria-describedby={describedBy}
              autoComplete="off"
              className="pl-9"
              value={query}
              placeholder={t('wizard.route.searchPlaceholder')}
              onChange={(e) => { setQuery(e.target.value); setOpen(true); if (value) onChange(null) }}
              onFocus={() => setOpen(true)}
              onBlur={onBlur}
              onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}
            />
            {loading && <Loader2 aria-hidden className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin" />}
          </div>
        </PopoverAnchor>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" onOpenAutoFocus={(e) => e.preventDefault()}>
          <CommandList id={listId}>
            <CommandEmpty>{failed ? t('wizard.route.searchFailed') : loading ? t('common.loading') : t('wizard.route.noResults')}</CommandEmpty>
            <CommandGroup>
              {results.map((r) => (
                <CommandItem key={r.id} value={r.id} onSelect={() => { onChange(r); setQuery(r.label); setOpen(false) }}>
                  <MapPin aria-hidden className="size-4 opacity-60" />
                  {r.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </PopoverContent>
      </Command>
    </Popover>
  )
}
