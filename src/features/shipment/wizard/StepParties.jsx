import { useEffect } from 'react'
import { useFormContext, useWatch } from 'react-hook-form'
import { COUNTRIES } from '../schemas/constants'
import { useTranslation } from 'react-i18next'
import { ControlledField, TextField } from '@/components/form'
import { Switch } from '@/components/shadcn/switch'
import { PartyForm } from '../fields/PartyForm'
import { FileUpload } from '../fields/FileUpload'

export function StepParties({ files }) {
  const { t } = useTranslation()
  const notify = useWatch({ name: 'parties.notifyEnabled' })
  const { getValues, getFieldState, setValue } = useFormContext()

  // Start each party in the country of its end of the route, until the user picks one.
  useEffect(() => {
    for (const [party, end] of [['sender', 'origin'], ['receiver', 'destination']]) {
      const country = getValues(`route.${end}`)?.country
      const name = `parties.${party}.country`
      if (country && COUNTRIES.includes(country) && !getFieldState(name).isDirty && !getValues(`parties.${party}.street`)) {
        setValue(name, country)
      }
    }
  }, [getValues, getFieldState, setValue])
  return (
    <div className="grid gap-6">
      <PartyForm prefix="parties.sender" legend={t('wizard.parties.sender')} />
      <PartyForm prefix="parties.receiver" legend={t('wizard.parties.receiver')} />
      <div className="rounded-[10px] border border-mist bg-white">
        <ControlledField name="parties.notifyEnabled" render={({ field, id }) => (
          <label htmlFor={id} className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-4 py-3">
            <span className="grid">
              <span className="text-[15px] font-medium">{t('wizard.parties.notify')}</span>
              <span className="text-[13px] text-nardo-deep">{t('wizard.parties.notifyHelp')}</span>
            </span>
            <Switch id={id} ref={field.ref} checked={field.value} onCheckedChange={field.onChange} />
          </label>
        )} />
        {notify && (
          <div className="grid gap-4 border-t border-mist p-4 sm:grid-cols-3">
            <TextField name="parties.notify.contact" label={t('wizard.parties.contact')} autoComplete="off" />
            <TextField name="parties.notify.phone" type="tel" label={t('auth.register.phone')} optional autoComplete="off" />
            <TextField name="parties.notify.email" type="email" label={t('auth.email')} autoComplete="off" />
          </div>
        )}
      </div>
      <section className="grid gap-3" aria-labelledby="docs-title">
        <h3 id="docs-title" className="text-lg">{t('wizard.parties.documents')}</h3>
        <ControlledField name="parties.documents" render={({ field, id, describedBy }) => (
          <FileUpload id={id} value={field.value} onChange={field.onChange} files={files} describedBy={describedBy} />
        )} />
      </section>
    </div>
  )
}
