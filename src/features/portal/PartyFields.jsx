import { useWatch } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { TextField, ControlledField } from '@/components/form'
import { RadioGroup, RadioCard } from '@/components/shadcn/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/shadcn/select'
import { COUNTRIES } from '@/features/shipment/schemas/constants'
import { countryName } from '@/lib/format'

/** Address fields at the form root (address book). */
export function PartyFields() {
  const { t } = useTranslation()
  const kind = useWatch({ name: 'kind' })
  const country = useWatch({ name: 'country' })
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <ControlledField name="kind" label={t('wizard.parties.kind')} className="sm:col-span-2" render={({ field }) => (
        <RadioGroup value={field.value} onValueChange={field.onChange} className="grid-cols-2" aria-label={t('wizard.parties.kind')}>
          <RadioCard id="ab-business" value="business"><span>{t('auth.register.business')}</span></RadioCard>
          <RadioCard id="ab-individual" value="individual"><span>{t('auth.register.individual')}</span></RadioCard>
        </RadioGroup>
      )} />
      {kind === 'business' && <TextField name="company" label={t('auth.register.company')} className="sm:col-span-2" />}
      <TextField name="contact" label={t('wizard.parties.contact')} />
      <TextField name="phone" type="tel" label={t('auth.register.phone')} />
      <TextField name="email" type="email" label={t('auth.email')} className="sm:col-span-2" />
      <TextField name="street" label={t('wizard.parties.street')} className="sm:col-span-2" />
      <TextField name="city" label={t('wizard.parties.city')} />
      <TextField name="postalCode" label={t('wizard.parties.postalCode')} />
      <ControlledField name="country" label={t('auth.register.country')} render={({ field, id }) => (
        <Select value={field.value} onValueChange={field.onChange}>
          <SelectTrigger id={id} ref={field.ref}><SelectValue /></SelectTrigger>
          <SelectContent>{COUNTRIES.map((c) => <SelectItem key={c} value={c}>{countryName(c)}</SelectItem>)}</SelectContent>
        </Select>
      )} />
      {kind === 'business' && <TextField name="taxNumber" label={country === 'AL' ? 'NIPT' : country === 'XK' ? 'NUI' : t('auth.register.taxNumber')} className="[&_input]:font-mono [&_input]:uppercase" />}
      <TextField name="eori" label="EORI" optional className="[&_input]:font-mono [&_input]:uppercase" />
    </div>
  )
}
