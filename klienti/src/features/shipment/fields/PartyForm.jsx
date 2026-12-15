import { useFormContext, useWatch } from 'react-hook-form'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { BookUser, UserRound } from 'lucide-react'
import { TextField, ControlledField } from '@/components/form'
import { RadioGroup, RadioCard } from '@/components/shadcn/radio-group'
import { fieldId } from '@/components/formUtils'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/shadcn/select'
import { Button } from '@/components/shadcn/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/shadcn/dropdown-menu'
import { COUNTRIES } from '@/features/shipment/schemas/constants'
import { countryName } from '@/lib/format'
import { listAddresses } from '@/lib/api'
import { useSession } from '@/features/auth/session'


export function PartyForm({ prefix, legend }) {
  const { t } = useTranslation()
  const { setValue, trigger } = useFormContext()
  const kind = useWatch({ name: `${prefix}.kind` })
  const country = useWatch({ name: `${prefix}.country` })
  const { user } = useSession()
  const addresses = useQuery({ queryKey: ['addresses'], queryFn: listAddresses })

  const fill = (data) => {
    for (const [k, v] of Object.entries(data)) setValue(`${prefix}.${k}`, v ?? '', { shouldDirty: true })
    trigger(prefix)
  }

  return (
    <fieldset className="grid gap-4 rounded-[10px] border border-mist bg-white p-4 sm:p-5">
      <legend className="px-1 text-lg">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" size="sm" disabled={!addresses.data?.items?.length}>
              <BookUser aria-hidden />
              {t('wizard.parties.fromBook')}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuLabel>{t('wizard.parties.addressBook')}</DropdownMenuLabel>
            {addresses.data?.items?.map((a) => (
              <DropdownMenuItem key={a.id} onSelect={() => fill({ kind: a.kind, company: a.company, contact: a.contact, phone: a.phone, email: a.email, street: a.street, city: a.city, postalCode: a.postalCode, country: a.country })}>
                <span className="grid">
                  <span>{a.label}</span>
                  <span className="text-[12px] text-nardo-deep">{a.city}, {countryName(a.country)}</span>
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        {user && (
          <Button type="button" variant="outline" size="sm" onClick={() => fill({ kind: user.accountType === 'business' ? 'business' : 'individual', company: user.company ?? '', contact: user.name, phone: user.phone, email: user.email, country: user.country ?? 'AL' })}>
            <UserRound aria-hidden />
            {t('wizard.parties.sameAsProfile')}
          </Button>
        )}
      </div>
      <ControlledField name={`${prefix}.kind`} label={t('wizard.parties.kind')} render={({ field }) => (
        <RadioGroup value={field.value} onValueChange={field.onChange} className="grid-cols-2" aria-label={t('wizard.parties.kind')}>
          <RadioCard id={`${fieldId(prefix)}-business`} value="business"><span>{t('auth.register.business')}</span></RadioCard>
          <RadioCard id={`${fieldId(prefix)}-individual`} value="individual"><span>{t('auth.register.individual')}</span></RadioCard>
        </RadioGroup>
      )} />
      <div className="grid gap-4 sm:grid-cols-2">
        {kind === 'business' && <TextField name={`${prefix}.company`} label={t('auth.register.company')} autoComplete="organization" className="sm:col-span-2" />}
        <TextField name={`${prefix}.contact`} label={t('wizard.parties.contact')} autoComplete="name" />
        <TextField name={`${prefix}.phone`} type="tel" label={t('auth.register.phone')} autoComplete="tel" inputMode="tel" />
        <TextField name={`${prefix}.email`} type="email" label={t('auth.email')} autoComplete="email" className="sm:col-span-2" />
        <TextField name={`${prefix}.street`} label={t('wizard.parties.street')} autoComplete="street-address" className="sm:col-span-2" />
        <TextField name={`${prefix}.city`} label={t('wizard.parties.city')} autoComplete="address-level2" />
        <TextField name={`${prefix}.postalCode`} label={t('wizard.parties.postalCode')} autoComplete="postal-code" inputMode={country === 'AL' || country === 'XK' ? 'numeric' : 'text'} />
        <ControlledField name={`${prefix}.country`} label={t('auth.register.country')} render={({ field, id, describedBy, invalid }) => (
          <Select value={field.value} onValueChange={field.onChange}>
            <SelectTrigger id={id} ref={field.ref} aria-describedby={describedBy} aria-invalid={invalid || undefined}><SelectValue /></SelectTrigger>
            <SelectContent>{COUNTRIES.map((c) => <SelectItem key={c} value={c}>{countryName(c)}</SelectItem>)}</SelectContent>
          </Select>
        )} />
        {kind === 'business' && (
          <TextField
            name={`${prefix}.taxNumber`}
            label={country === 'AL' ? 'NIPT' : country === 'XK' ? 'NUI' : t('auth.register.taxNumber')}
            autoComplete="off"
            spellCheck={false}
            className="[&_input]:font-mono [&_input]:uppercase"
          />
        )}
        <TextField name={`${prefix}.eori`} label="EORI" optional autoComplete="off" spellCheck={false} className="[&_input]:font-mono [&_input]:uppercase" />
      </div>
    </fieldset>
  )
}
