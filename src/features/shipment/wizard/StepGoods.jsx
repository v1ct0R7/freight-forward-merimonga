import { useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { CircleHelp } from 'lucide-react'
import { ControlledField, TextField } from '@/components/form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/shadcn/select'
import { RadioGroup, RadioCard } from '@/components/shadcn/radio-group'
import { Switch } from '@/components/shadcn/switch'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/shadcn/popover'
import { COUNTRIES, DG_CLASSES, PACKING_GROUPS } from '../schemas/constants'
import { QUOTE_CURRENCIES } from '@/features/quote/config/currencies'
import { countryName } from '@/lib/format'

function Toggle({ name, label, help, children }) {
  const open = useWatch({ name })
  return (
    <div className="rounded-[10px] border border-mist bg-white">
      <ControlledField name={name} render={({ field, id }) => (
        <label htmlFor={id} className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-4 py-3">
          <span className="grid">
            <span className="text-[15px] font-medium">{label}</span>
            {help && <span className="text-[13px] text-nardo-deep">{help}</span>}
          </span>
          <Switch id={id} ref={field.ref} checked={field.value} onCheckedChange={field.onChange} aria-expanded={children ? Boolean(open) : undefined} />
        </label>
      )} />
      {open && children && <div className="grid gap-4 border-t border-mist p-4">{children}</div>}
    </div>
  )
}

export function StepGoods() {
  const { t } = useTranslation()
  return (
    <div className="grid gap-6">
      <TextField name="goods.description" label={t('wizard.goods.description')} description={t('wizard.goods.descriptionHelp')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="relative">
          <TextField
            name="goods.hsCode"
            label={t('wizard.goods.hs')}
            optional
            inputMode="numeric"
            autoComplete="off"
            className="[&_input]:font-mono"
            description={t('wizard.goods.hsExample')}
          />
          <Popover>
            <PopoverTrigger asChild>
              <button type="button" className="absolute -top-2 right-0 inline-flex size-9 items-center justify-center rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <CircleHelp aria-hidden className="size-4" />
                <span className="sr-only">{t('wizard.goods.hsHelpTitle')}</span>
              </button>
            </PopoverTrigger>
            <PopoverContent className="text-[14px]">{t('wizard.goods.hsHelp')}</PopoverContent>
          </Popover>
        </div>
        <ControlledField name="goods.originCountry" label={t('wizard.goods.originCountry')} render={({ field, id, describedBy, invalid }) => (
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger id={id} ref={field.ref} aria-describedby={describedBy} aria-invalid={invalid || undefined}><SelectValue /></SelectTrigger>
            <SelectContent>{COUNTRIES.map((c) => <SelectItem key={c} value={c}>{countryName(c)}</SelectItem>)}</SelectContent>
          </Select>
        )} />
        <TextField name="goods.value" label={t('wizard.goods.value')} inputMode="decimal" autoComplete="off" description={t('wizard.goods.valueHelp')} />
        <ControlledField name="goods.currency" label={t('wizard.goods.currency')} render={({ field, id }) => (
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger id={id} ref={field.ref}><SelectValue /></SelectTrigger>
            <SelectContent>{QUOTE_CURRENCIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
        )} />
      </div>
      <ControlledField name="goods.condition" label={t('wizard.goods.condition')} render={({ field }) => (
        <RadioGroup value={field.value} onValueChange={field.onChange} className="grid-cols-1 sm:grid-cols-3" aria-label={t('wizard.goods.condition')}>
          {['new', 'used', 'personal'].map((c) => <RadioCard key={c} id={`cond-${c}`} value={c}><span>{t(`wizard.goods.conditions.${c}`)}</span></RadioCard>)}
        </RadioGroup>
      )} />

      <div className="grid gap-3">
        <Toggle name="goods.dangerous" label={t('wizard.goods.dangerous')} help={t('wizard.goods.dangerousHelp')}>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="goods.dg.unNumber" label={t('wizard.goods.un')} inputMode="numeric" autoComplete="off" className="[&_input]:font-mono" description={t('wizard.goods.unHelp')} />
            <ControlledField name="goods.dg.dgClass" label={t('wizard.goods.dgClass')} render={({ field, id, invalid, describedBy }) => (
              <Select value={field.value ?? ''} onValueChange={field.onChange}>
                <SelectTrigger id={id} ref={field.ref} aria-invalid={invalid || undefined} aria-describedby={describedBy}><SelectValue placeholder={t('wizard.goods.choose')} /></SelectTrigger>
                <SelectContent>{DG_CLASSES.map((c) => <SelectItem key={c} value={c}>{t('wizard.goods.classN', { n: c })}</SelectItem>)}</SelectContent>
              </Select>
            )} />
            <ControlledField name="goods.dg.packingGroup" label={t('wizard.goods.packingGroup')} optional render={({ field, id }) => (
              <Select value={field.value ?? ''} onValueChange={field.onChange}>
                <SelectTrigger id={id} ref={field.ref}><SelectValue placeholder={t('wizard.goods.choose')} /></SelectTrigger>
                <SelectContent>{PACKING_GROUPS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            )} />
            <TextField name="goods.dg.netQuantity" label={t('wizard.goods.netQuantity')} autoComplete="off" />
          </div>
          <p className="text-[14px] text-nardo-deep">{t('wizard.goods.sdsNote')}</p>
        </Toggle>
        <Toggle name="goods.lithium" label={t('wizard.goods.lithium')} help={t('wizard.goods.lithiumHelp')} />
        <Toggle name="goods.temperatureControlled" label={t('wizard.goods.temperature')}>
          <div className="grid grid-cols-2 gap-4">
            <TextField name="goods.tempMin" label={t('wizard.goods.tempMin')} inputMode="decimal" suffix="°C" autoComplete="off" />
            <TextField name="goods.tempMax" label={t('wizard.goods.tempMax')} inputMode="decimal" suffix="°C" autoComplete="off" />
          </div>
        </Toggle>
        <Toggle name="goods.fragile" label={t('wizard.goods.fragile')} />
        <Toggle name="goods.oversized" label={t('wizard.goods.oversized')} help={t('wizard.goods.oversizedHelp')} />
        <Toggle name="goods.insurance" label={t('wizard.goods.insurance')} help={t('wizard.goods.insuranceHelp')} />
      </div>
    </div>
  )
}
