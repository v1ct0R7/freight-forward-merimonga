import { useFormContext } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Pencil } from 'lucide-react'
import { ControlledField } from '@/components/form'
import { Checkbox } from '@/components/shadcn/checkbox'
import { Button } from '@/components/shadcn/button'
import { countryName, formatDate } from '@/lib/format'

function Group({ title, step, onEdit, children }) {
  const { t } = useTranslation()
  return (
    <section className="rounded-[10px] border border-mist bg-white p-4 sm:p-5" aria-labelledby={`rev-${step}`}>
      <div className="flex items-center justify-between gap-3">
        <h3 id={`rev-${step}`} className="text-lg">{title}</h3>
        <Button type="button" variant="ghost" size="sm" onClick={() => onEdit(step)} aria-label={`${t('wizard.review.edit')}: ${title}`}>
          <Pencil aria-hidden />{t('wizard.review.edit')}
        </Button>
      </div>
      <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">{children}</dl>
    </section>
  )
}

function Item({ label, children }) {
  return (
    <div className="grid gap-0.5">
      <dt className="text-[13px] text-nardo-deep">{label}</dt>
      <dd className="m-0 text-[15px] break-words">{children || '—'}</dd>
    </div>
  )
}

export function StepReview({ onEdit }) {
  const { t } = useTranslation()
  const { getValues } = useFormContext()
  const v = getValues()
  const r = v.route
  const g = v.goods
  const party = (p) => [p.kind === 'business' ? p.company : null, p.contact, p.street, `${p.postalCode} ${p.city}`, countryName(p.country)].filter(Boolean).join(', ')
  const flags = ['dangerous', 'lithium', 'temperatureControlled', 'fragile', 'oversized', 'insurance'].filter((k) => g[k]).map((k) => t(`wizard.review.flags.${k}`))
  return (
    <div className="grid gap-4">
      <Group title={t('wizard.steps.route')} step="route" onEdit={onEdit}>
        <Item label={t('wizard.route.mode')}>{t(`modes.${r.mode}`)}{r.service ? ` · ${t(`services.${r.service}`)}` : ''}</Item>
        <Item label={t('wizard.route.readyDate')}>{formatDate(r.readyDate)}</Item>
        <Item label={t('wizard.route.origin')}>{r.origin?.label} ({t(`wizard.route.${r.originScope}`)})</Item>
        <Item label={t('wizard.route.destination')}>{r.destination?.label} ({t(`wizard.route.${r.destinationScope}`)})</Item>
        <Item label={t('wizard.route.incoterm')}><span className="font-mono">{r.incoterm}</span> {r.incotermPlace}</Item>
      </Group>
      <Group title={t('wizard.steps.packages')} step="packages" onEdit={onEdit}>
        {v.packages.lines.map((l, i) => (
          <Item key={i} label={`${t('wizard.packages.line', { n: i + 1 })} · ${t(`packaging.${l.packaging}`)}`}>
            <span className="font-mono text-[14px] num">
              {l.quantity} × {l.length} × {l.width} × {l.height} {v.packages.dimUnit}, {l.weight} {v.packages.weightUnit} {v.packages.weightMode === 'line' ? t('wizard.packages.perLineShort') : t('wizard.packages.perPieceShort')}
            </span>
            <span className="block text-[13px] text-nardo-deep">{[l.stackable ? t('wizard.packages.stackable') : t('wizard.review.notStackable'), l.thisSideUp && t('wizard.packages.thisSideUp')].filter(Boolean).join(' · ')}</span>
          </Item>
        ))}
      </Group>
      <Group title={t('wizard.steps.goods')} step="goods" onEdit={onEdit}>
        <Item label={t('wizard.goods.description')}>{g.description}</Item>
        <Item label={t('wizard.goods.hs')}>{g.hsCode && <span className="font-mono">{g.hsCode}</span>}</Item>
        <Item label={t('wizard.goods.value')}>{g.value ? `${g.value} ${g.currency}` : ''}</Item>
        <Item label={t('wizard.goods.originCountry')}>{countryName(g.originCountry)}</Item>
        <Item label={t('wizard.review.special')}>{flags.join(', ')}</Item>
        {g.dangerous && <Item label={t('wizard.goods.un')}><span className="font-mono">UN {g.dg?.unNumber}</span> · {t('wizard.goods.classN', { n: g.dg?.dgClass })}</Item>}
      </Group>
      <Group title={t('wizard.steps.parties')} step="parties" onEdit={onEdit}>
        <Item label={t('wizard.parties.sender')}>{party(v.parties.sender)}</Item>
        <Item label={t('wizard.parties.receiver')}>{party(v.parties.receiver)}</Item>
        <Item label={t('wizard.parties.documents')}>{v.parties.documents.map((d) => d.name).join(', ')}</Item>
      </Group>
      <fieldset className="grid gap-1 rounded-[10px] border border-mist bg-white p-4">
        <legend className="px-1 text-lg">{t('wizard.review.confirmations')}</legend>
        {['confirmCorrect', 'confirmNoProhibited'].map((k) => (
          <ControlledField key={k} name={`review.${k}`} render={({ field, id, invalid, describedBy }) => (
            <label htmlFor={id} className="flex min-h-11 items-start gap-3 py-2 text-[15px]">
              <Checkbox id={id} ref={field.ref} className="mt-0.5" checked={field.value} onCheckedChange={(c) => field.onChange(c === true)} aria-invalid={invalid || undefined} aria-describedby={describedBy} aria-required />
              {t(`wizard.review.${k}`)}
            </label>
          )} />
        ))}
      </fieldset>
    </div>
  )
}
