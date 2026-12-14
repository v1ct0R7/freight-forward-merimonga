import { lazy, Suspense } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Truck, Ship, Plane, Sparkles } from 'lucide-react'
import { ControlledField, TextField } from '@/components/form'
import { RadioGroup, RadioCard } from '@/components/shadcn/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/shadcn/select'
import { PlaceSearch } from '../fields/PlaceSearch'
import { DateField } from '../fields/DateField'
import { IncotermTable } from '@/features/quote/components/IncotermTable'
import { incotermsForMode, incotermSuggestion } from '@/features/quote/engine/incoterms'
import { SERVICES_BY_MODE } from '@/features/quote/config/chargeable'
import { readyDateWarnings } from '../schemas/warnings'
import { todayInZone, zoneForCountry } from '../schemas/fields'

const RouteMap = lazy(() => import('@/features/tracking/RouteMap'))
const ICONS = { road: Truck, sea: Ship, air: Plane, recommend: Sparkles }

export function StepRoute() {
  const { t } = useTranslation()
  const { setValue, getValues } = useFormContext()
  const [mode, service, origin, destination, readyDate, incoterm] = useWatch({ name: ['route.mode', 'route.service', 'route.origin', 'route.destination', 'route.readyDate', 'route.incoterm'] })
  const terms = mode === 'recommend' ? incotermsForMode('road') : incotermsForMode(mode)
  const suggestion = incotermSuggestion(incoterm, mode, service)
  const minDate = todayInZone(zoneForCountry(origin?.country ?? 'AL'))

  const onMode = (m) => {
    setValue('route.mode', m, { shouldDirty: true })
    setValue('route.service', m === 'recommend' ? '' : SERVICES_BY_MODE[m][0], { shouldDirty: true })
    if (m !== 'sea' && !incotermsForMode(m === 'recommend' ? 'road' : m).includes(getValues('route.incoterm'))) setValue('route.incoterm', 'FCA')
  }

  return (
    <div className="grid gap-6">
      <ControlledField name="route.mode" label={t('wizard.route.mode')} render={({ field }) => (
        <RadioGroup value={field.value} onValueChange={onMode} className="grid-cols-2 sm:grid-cols-4" aria-label={t('wizard.route.mode')}>
          {['road', 'sea', 'air', 'recommend'].map((m) => {
            const Icon = ICONS[m]
            return (
              <RadioCard key={m} id={`mode-${m}`} value={m}>
                <span className="flex items-center gap-2 font-medium"><Icon aria-hidden className="size-4" />{t(`modes.${m}`)}</span>
              </RadioCard>
            )
          })}
        </RadioGroup>
      )} />

      {mode !== 'recommend' && (
        <ControlledField name="route.service" label={t('wizard.route.service')} render={({ field }) => (
          <RadioGroup value={field.value} onValueChange={field.onChange} className="grid-cols-1 sm:grid-cols-2" aria-label={t('wizard.route.service')}>
            {SERVICES_BY_MODE[mode].map((s) => (
              <RadioCard key={s} id={`service-${s}`} value={s}>
                <span className="font-medium">{t(`services.${s}`)}</span>
                <span className="text-[13px] text-nardo-deep">{t(`wizard.route.serviceHelp.${s}`)}</span>
              </RadioCard>
            ))}
          </RadioGroup>
        )} />
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {[['origin', 'originScope'], ['destination', 'destinationScope']].map(([key, scope]) => (
          <div key={key} className="grid gap-3">
            <ControlledField name={`route.${key}`} label={t(`wizard.route.${key}`)} render={({ field, id, invalid, describedBy }) => (
              <PlaceSearch id={id} value={field.value} onChange={field.onChange} onBlur={field.onBlur} inputRef={field.ref} invalid={invalid} describedBy={describedBy} country={key === 'origin' ? 'AL' : undefined} />
            )} />
            <ControlledField name={`route.${scope}`} label={t(`wizard.route.${scope}`)} render={({ field }) => (
              <RadioGroup value={field.value} onValueChange={field.onChange} className="grid-cols-2" aria-label={t(`wizard.route.${scope}`)}>
                <RadioCard id={`${scope}-door`} value="door"><span>{t('wizard.route.door')}</span></RadioCard>
                <RadioCard id={`${scope}-terminal`} value="terminal"><span>{t('wizard.route.terminal')}</span></RadioCard>
              </RadioGroup>
            )} />
          </div>
        ))}
      </div>

      {origin && destination && mode !== 'recommend' && (
        <Suspense fallback={null}>
          <RouteMap origin={origin} destination={destination} mode={mode} />
        </Suspense>
      )}

      <ControlledField
        name="route.readyDate"
        label={t('wizard.route.readyDate')}
        description={t('wizard.route.readyDateHelp')}
        warning={readyDateWarnings(readyDate)[0]}
        className="max-w-md"
        render={({ field, id, invalid, describedBy }) => (
          <DateField id={id} value={field.value} onChange={field.onChange} onBlur={field.onBlur} buttonRef={field.ref} invalid={invalid} describedBy={describedBy} minDate={minDate} />
        )}
      />

      <div className="grid gap-5 md:grid-cols-[1fr_1fr]">
        <div className="grid content-start gap-4">
          <ControlledField name="route.incoterm" label={t('wizard.route.incoterm')} description={t('wizard.route.incotermHelp')} render={({ field, id, invalid, describedBy }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger id={id} ref={field.ref} aria-invalid={invalid || undefined} aria-describedby={describedBy}><SelectValue /></SelectTrigger>
              <SelectContent>
                {terms.map((c) => <SelectItem key={c} value={c}><span className="font-mono">{c}</span> · {t(`incoterms.names.${c}`)}</SelectItem>)}
              </SelectContent>
            </Select>
          )} />
          {suggestion && <p className="rounded-[6px] bg-mist px-3 py-2 text-[14px]">{t('wizard.route.containerSuggestion', { terms: suggestion.join(', ') })}</p>}
          <TextField name="route.incotermPlace" label={t('wizard.route.incotermPlace')} description={t('wizard.route.incotermPlaceHelp')} />
        </div>
        <div className="rounded-[10px] border border-mist bg-white p-4">
          <IncotermTable code={incoterm} />
        </div>
      </div>
    </div>
  )
}
