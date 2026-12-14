import { useForm, useWatch, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import { updateProfile } from '@/lib/api'
import { useSession, SESSION_KEY } from '@/features/auth/session'
import { phoneField, eoriField, taxNumberValid } from '@/features/shipment/schemas/fields'
import { COUNTRIES } from '@/features/shipment/schemas/constants'
import { PageHeader } from './PageHeader'
import { TextField, ControlledField, ErrorSummary } from '@/components/form'
import { applyServerErrors } from '@/components/formUtils'
import { Button } from '@/components/shadcn/button'
import { Switch } from '@/components/shadcn/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/shadcn/select'
import { Field, FieldLabel, FieldDescription } from '@/components/shadcn/field'
import { Input } from '@/components/shadcn/input'
import { countryName } from '@/lib/format'

const profileSchema = (business) => z.object({
  name: z.string().trim().min(2, { message: 'v.name' }),
  phone: phoneField,
  company: z.string().optional(),
  country: z.string(),
  taxNumber: z.string().optional(),
  eori: eoriField,
  marketing: z.boolean(),
}).superRefine((v, ctx) => {
  if (!business) return
  if (!v.company || v.company.trim().length < 2) ctx.addIssue({ code: 'custom', path: ['company'], message: 'v.company' })
  if (!taxNumberValid(v.taxNumber, v.country)) ctx.addIssue({ code: 'custom', path: ['taxNumber'], message: v.country === 'AL' ? 'v.nipt' : v.country === 'XK' ? 'v.nui' : 'v.tax' })
})

export default function ProfilePage() {
  const { t } = useTranslation()
  const { user } = useSession()
  const qc = useQueryClient()
  const business = user.accountType === 'business'
  const form = useForm({
    resolver: zodResolver(profileSchema(business)),
    mode: 'onTouched',
    defaultValues: { name: user.name ?? '', phone: user.phone ?? '', company: user.company ?? '', country: user.country ?? 'AL', taxNumber: user.taxNumber ?? '', eori: user.eori ?? '', marketing: Boolean(user.marketing) },
  })
  const save = useMutation({
    mutationFn: updateProfile,
    onSuccess: (r) => { qc.setQueryData(SESSION_KEY, r.user); toast.success(t('profile.saved')) },
    onError: (e) => { if (!applyServerErrors(form.setError, e.fieldErrors)) toast.error(t('errors.server')) },
  })
  const country = useWatch({ control: form.control, name: 'country' })
  return (
    <div className="px-4 pt-6 pb-16 sm:px-8">
      <PageHeader eyebrow={t('portal.nav.profile')} title={t('profile.title')} />
      <FormProvider {...form}>
        <form noValidate onSubmit={form.handleSubmit((v) => save.mutate(v))} className="mt-6 grid max-w-2xl gap-5 rounded-[10px] border border-mist bg-white p-5 sm:p-6">
          <ErrorSummary errors={form.formState.errors} submitCount={form.formState.submitCount} />
          <Field>
            <FieldLabel htmlFor="p-email">{t('auth.email')}</FieldLabel>
            <Input id="p-email" value={user.email} readOnly aria-describedby="p-email-desc" className="bg-fog" />
            <FieldDescription id="p-email-desc">{t('profile.emailHelp')}</FieldDescription>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField name="name" label={t('auth.register.name')} autoComplete="name" />
            <TextField name="phone" type="tel" label={t('auth.register.phone')} autoComplete="tel" />
          </div>
          {business && (
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField name="company" label={t('auth.register.company')} autoComplete="organization" className="sm:col-span-2" />
              <ControlledField name="country" label={t('auth.register.country')} render={({ field, id }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id={id} ref={field.ref}><SelectValue /></SelectTrigger>
                  <SelectContent>{COUNTRIES.map((c) => <SelectItem key={c} value={c}>{countryName(c)}</SelectItem>)}</SelectContent>
                </Select>
              )} />
              <TextField name="taxNumber" label={country === 'AL' ? 'NIPT' : country === 'XK' ? 'NUI' : t('auth.register.taxNumber')} className="[&_input]:font-mono [&_input]:uppercase" />
              <TextField name="eori" label="EORI" optional className="[&_input]:font-mono [&_input]:uppercase" />
            </div>
          )}
          <ControlledField name="marketing" render={({ field, id }) => (
            <label htmlFor={id} className="flex min-h-11 items-center justify-between gap-4">
              <span>{t('profile.marketing')}</span>
              <Switch id={id} ref={field.ref} checked={field.value} onCheckedChange={field.onChange} />
            </label>
          )} />
          <Button type="submit" variant="dark" className="justify-self-start" disabled={save.isPending}>{save.isPending && <Loader2 aria-hidden className="animate-spin" />}{t('common.save')}</Button>
        </form>
      </FormProvider>
    </div>
  )
}
