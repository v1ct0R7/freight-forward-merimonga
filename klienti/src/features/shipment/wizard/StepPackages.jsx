import { useFieldArray, useFormContext, useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Copy, Trash2, Plus } from 'lucide-react'
import { toast } from 'sonner'
import Decimal from 'decimal.js'
import { ControlledField, TextField } from '@/components/form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/shadcn/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/shadcn/tabs'
import { Checkbox } from '@/components/shadcn/checkbox'
import { Button } from '@/components/shadcn/button'
import { FieldWarning } from '@/components/shadcn/field'
import { IsoBox } from '../fields/IsoBox'
import { PACKAGING_TYPES, PALLET_PRESETS, SERVICE_LIMITS } from '../schemas/constants'
import { packageWarnings } from '../schemas/warnings'
import { parseDecimalInput } from '@/lib/units'
import { formatNumber } from '@/lib/format'
import { emptyLine } from './emptyLine'


/** Weight shown both ways (per piece and per line) to catch the most common mistake. */
function BothWays({ line, weightMode, weightUnit, t }) {
  const q = parseDecimalInput(line?.quantity)
  const w = parseDecimalInput(line?.weight)
  if (!q.ok || !w.ok || Number(q.value) < 1 || !/^\d+$/.test(q.value)) return null
  const qd = new Decimal(q.value)
  const wd = new Decimal(w.value)
  const perPiece = weightMode === 'line' ? wd.div(qd) : wd
  const perLine = weightMode === 'line' ? wd : wd.mul(qd)
  return (
    <p className="font-mono text-[12px] text-nardo-deep num" data-testid="both-ways">
      {t('wizard.packages.bothWays', { piece: formatNumber(perPiece.toFixed(), { max: 2 }), line: formatNumber(perLine.toFixed(), { max: 2 }), unit: weightUnit, q: q.value })}
    </p>
  )
}

function LineCard({ index, field, remove, duplicate, units, serviceLimits, canRemove }) {
  const { t } = useTranslation()
  const { setValue } = useFormContext()
  const line = useWatch({ name: `packages.lines.${index}` })
  const warnings = packageWarnings(line, { ...units, serviceLimits })
  const p = `packages.lines.${index}`
  const unitLabel = units.dimUnit

  return (
    <li className="grid gap-4 rounded-[10px] border border-mist bg-white p-4 sm:p-5" aria-labelledby={`${field.id}-title`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={`${field.id}-title`} className="text-lg">{t('wizard.packages.line', { n: index + 1 })}</h3>
        <div className="flex gap-1">
          <Button type="button" variant="ghost" size="sm" onClick={() => duplicate(index)}><Copy aria-hidden />{t('wizard.packages.duplicate')}</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)} disabled={!canRemove}><Trash2 aria-hidden />{t('common.delete')}</Button>
        </div>
      </div>
      <div className="grid gap-5 xl:grid-cols-[1fr_220px]">
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
            <ControlledField name={`${p}.packaging`} label={t('wizard.packages.packaging')} render={({ field: f, id, describedBy }) => (
              <Select value={f.value} onValueChange={f.onChange}>
                <SelectTrigger id={id} ref={f.ref} aria-describedby={describedBy}><SelectValue /></SelectTrigger>
                <SelectContent>{PACKAGING_TYPES.map((k) => <SelectItem key={k} value={k}>{t(`packaging.${k}`)}</SelectItem>)}</SelectContent>
              </Select>
            )} />
            <div className="grid gap-1.5">
              <span className="text-[14px] font-medium" id={`${field.id}-presets`}>{t('wizard.packages.presets')}</span>
              <div className="flex gap-2" role="group" aria-labelledby={`${field.id}-presets`}>
                {Object.entries(PALLET_PRESETS).map(([k, v]) => (
                  <Button key={k} type="button" variant="outline" onClick={() => {
                    const f = units.dimUnit === 'in' ? (x) => new Decimal(x).div('2.54').toDecimalPlaces(1).toString() : (x) => x
                    setValue(`${p}.packaging`, 'pallet')
                    setValue(`${p}.length`, f(v.length), { shouldValidate: true })
                    setValue(`${p}.width`, f(v.width), { shouldValidate: true })
                    document.getElementById(`f-packages-lines-${index}-height`)?.focus()
                  }}>
                    {t(`wizard.packages.preset.${k}`)}
                  </Button>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <TextField name={`${p}.quantity`} label={t('wizard.packages.quantity')} inputMode="numeric" autoComplete="off" />
            <TextField name={`${p}.length`} label={t('wizard.packages.length')} inputMode="decimal" autoComplete="off" suffix={unitLabel} />
            <TextField name={`${p}.width`} label={t('wizard.packages.width')} inputMode="decimal" autoComplete="off" suffix={unitLabel} />
            <TextField name={`${p}.height`} label={t('wizard.packages.height')} inputMode="decimal" autoComplete="off" suffix={unitLabel} />
          </div>
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr]">
            <TextField
              name={`${p}.weight`}
              label={units.weightMode === 'line' ? t('wizard.packages.weightLine') : t('wizard.packages.weightPiece')}
              inputMode="decimal"
              autoComplete="off"
              suffix={units.weightUnit}
            />
            <div className="grid content-end gap-2 pb-1">
              <BothWays line={line} weightMode={units.weightMode} weightUnit={units.weightUnit} t={t} />
            </div>
          </div>
          {warnings.map((w) => <FieldWarning key={w} message={w} />)}
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {['stackable', 'thisSideUp'].map((k) => (
              <ControlledField key={k} name={`${p}.${k}`} render={({ field: f, id }) => (
                <label htmlFor={id} className="flex min-h-11 items-center gap-3 text-[15px]">
                  <Checkbox id={id} ref={f.ref} checked={f.value} onCheckedChange={(v) => f.onChange(v === true)} />
                  {t(`wizard.packages.${k}`)}
                </label>
              )} />
            ))}
          </div>
        </div>
        <div className="grid place-items-center rounded-[6px] bg-fog p-3">
          <IsoBox length={toCm(line?.length, units.dimUnit)} width={toCm(line?.width, units.dimUnit)} height={toCm(line?.height, units.dimUnit)} dims={{ l: num(line?.length), w: num(line?.width), h: num(line?.height) }} unitLabel={unitLabel} size={200} className="h-48 w-full" />
        </div>
      </div>
    </li>
  )
}

const num = (v) => {
  const p = parseDecimalInput(v)
  return p.ok ? Number(p.value) : 0
}
const toCm = (v, unit) => num(v) * (unit === 'in' ? 2.54 : 1)

export function StepPackages() {
  const { t } = useTranslation()
  const { control, setValue, getValues } = useFormContext()
  const { fields, append, remove, insert } = useFieldArray({ control, name: 'packages.lines' })
  const [dimUnit, weightUnit, weightMode, mode, service] = useWatch({ name: ['packages.dimUnit', 'packages.weightUnit', 'packages.weightMode', 'route.mode', 'route.service'] })
  const serviceLimits = mode && service ? SERVICE_LIMITS[`${mode}-${service}`] : null

  const removeWithUndo = (index) => {
    const removed = getValues(`packages.lines.${index}`)
    remove(index)
    toast(t('wizard.packages.removed', { n: index + 1 }), {
      action: { label: t('common.undo'), onClick: () => insert(index, removed) },
    })
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end gap-6">
        <div className="grid gap-1.5">
          <span id="dim-unit-label" className="text-[14px] font-medium">{t('wizard.packages.dimUnit')}</span>
          <Tabs value={dimUnit} onValueChange={(v) => setValue('packages.dimUnit', v, { shouldDirty: true })}>
            <TabsList aria-labelledby="dim-unit-label"><TabsTrigger value="cm">cm</TabsTrigger><TabsTrigger value="in">in</TabsTrigger></TabsList>
          </Tabs>
        </div>
        <div className="grid gap-1.5">
          <span id="weight-unit-label" className="text-[14px] font-medium">{t('wizard.packages.weightUnit')}</span>
          <Tabs value={weightUnit} onValueChange={(v) => setValue('packages.weightUnit', v, { shouldDirty: true })}>
            <TabsList aria-labelledby="weight-unit-label"><TabsTrigger value="kg">kg</TabsTrigger><TabsTrigger value="lb">lb</TabsTrigger></TabsList>
          </Tabs>
        </div>
        <div className="grid gap-1.5">
          <span id="weight-mode-label" className="text-[14px] font-medium">{t('wizard.packages.weightMode')}</span>
          <Tabs value={weightMode} onValueChange={(v) => setValue('packages.weightMode', v, { shouldDirty: true })}>
            <TabsList aria-labelledby="weight-mode-label">
              <TabsTrigger value="piece">{t('wizard.packages.perPiece')}</TabsTrigger>
              <TabsTrigger value="line">{t('wizard.packages.perLine')}</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>
      <ul className="grid gap-4">
        {fields.map((f, i) => (
          <LineCard
            key={f.id}
            index={i}
            field={f}
            remove={removeWithUndo}
            duplicate={(idx) => insert(idx + 1, { ...getValues(`packages.lines.${idx}`) })}
            units={{ dimUnit, weightUnit, weightMode }}
            serviceLimits={serviceLimits}
            canRemove={fields.length > 1}
          />
        ))}
      </ul>
      <Button type="button" variant="outline" className="justify-self-start" onClick={() => append(emptyLine())}>
        <Plus aria-hidden />{t('wizard.packages.add')}
      </Button>
    </div>
  )
}
