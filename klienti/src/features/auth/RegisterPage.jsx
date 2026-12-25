import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm, useWatch, FormProvider, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Loader2, MailCheck } from 'lucide-react'
import { registerAccountSchema, registerBusinessSchema, passwordProblems } from './schemas'
import { useRegister, safeNext } from './session'
import { authErrorKey } from './authErrors'
import { AuthCard, AuthAlert } from './AuthCard'
import { PasswordInput } from './PasswordInput'
import { TextField, ControlledField, ErrorSummary } from '@/components/form'
import { applyServerErrors } from '@/components/formUtils'
import { RadioGroup, RadioCard } from '@/components/shadcn/radio-group'
import { Checkbox } from '@/components/shadcn/checkbox'
import { Button } from '@/components/shadcn/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/shadcn/select'
import { FieldError } from '@/components/shadcn/field'
import { countryName } from '@/lib/format'
import { COUNTRIES } from '@/features/shipment/schemas/constants'

const glassRadio = 'hover:bg-white/10 has-[[data-state=checked]]:border-white has-[[data-state=checked]]:ring-white [&_[data-slot=radio-group-item][data-state=checked]]:bg-white'

function Consent({ name, children, required }) {
  return (
    <Controller name={name} render={({ field, fieldState }) => (
      <div className="grid gap-1">
        <label className="flex min-h-11 items-start gap-3 py-2 text-[14px] leading-snug">
          <Checkbox
            id={`f-${name}`}
            className="mt-0.5"
            checked={field.value === true}
            onCheckedChange={(v) => field.onChange(v === true)}
            aria-invalid={fieldState.invalid || undefined}
            aria-required={required || undefined}
            aria-describedby={fieldState.error ? `f-${name}-err` : undefined}
          />
          <span>{children}</span>
        </label>
        <FieldError id={`f-${name}-err`} message={fieldState.error?.message} />
      </div>
    )} />
  )
}

export default function RegisterPage() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const register = useRegister()
  const [step, setStep] = useState(1)
  const [account, setAccount] = useState(null)
  const [verify, setVerify] = useState(false)

  const step1 = useForm({
    resolver: zodResolver(registerAccountSchema),
    mode: 'onTouched',
    defaultValues: { accountType: 'individual', name: '', email: '', phone: '', password: '', terms: false, marketing: false },
  })
  const step2 = useForm({
    resolver: zodResolver(registerBusinessSchema),
    mode: 'onTouched',
    defaultValues: { company: '', country: 'AL', taxNumber: '', eori: '' },
  })

  const accountType = useWatch({ control: step1.control, name: 'accountType' })
  const country = useWatch({ control: step2.control, name: 'country' })

  const finish = (body) => {
    register.mutate(body, {
      onSuccess: (r) => {
        if (r.verificationRequired || !r.user) setVerify(true)
        else navigate(safeNext(params.get('next')) ?? '/app', { replace: true })
      },
      onError: (e) => {
        applyServerErrors(step === 1 ? step1.setError : step2.setError, e.fieldErrors)
      },
    })
  }

  const onStep1 = step1.handleSubmit((v) => {
    setAccount(v)
    if (v.accountType === 'business') setStep(2)
    else finish(v)
  })

  const onStep2 = step2.handleSubmit((v) => {
    const problem = passwordProblems(account.password, { email: account.email, company: v.company })
    if (problem) {
      setStep(1)
      setTimeout(() => step1.setError('password', { type: 'manual', message: problem }, { shouldFocus: true }), 0)
      return
    }
    finish({ ...account, ...v })
  })

  if (verify) {
    return (
      <AuthCard title={t('auth.register.verifyTitle')}>
        <div className="grid gap-4">
          <MailCheck aria-hidden className="size-10" />
          <p>{t('auth.register.verifyBody')}</p>
          <Button asChild variant="light"><Link to="/hyr" preventScrollReset>{t('auth.login.submit')}</Link></Button>
        </div>
      </AuthCard>
    )
  }

  const errorKey = register.error && !register.error.fieldErrors ? authErrorKey(register.error) : null

  return (
    <AuthCard
      className="max-w-[540px]"
      title={t('auth.register.title')}
      subtitle={accountType === 'business' ? t('auth.register.stepOf', { step, total: 2 }) : t('auth.register.subtitle')}
    >
      {step === 1 ? (
        <FormProvider {...step1}>
          <form noValidate onSubmit={onStep1} className="grid gap-4">
            <ErrorSummary errors={step1.formState.errors} submitCount={step1.formState.submitCount} />
            {errorKey && <AuthAlert>{t(errorKey)}</AuthAlert>}
            <ControlledField name="accountType" label={t('auth.register.accountType')} render={({ field }) => (
              <RadioGroup value={field.value} onValueChange={field.onChange} className="grid-cols-2" aria-label={t('auth.register.accountType')}>
                <RadioCard id="acc-individual" value="individual" className={glassRadio}>
                  <span className="font-medium">{t('auth.register.individual')}</span>
                </RadioCard>
                <RadioCard id="acc-business" value="business" className={glassRadio}>
                  <span className="font-medium">{t('auth.register.business')}</span>
                </RadioCard>
              </RadioGroup>
            )} />
            <div className="grid items-start gap-4 sm:grid-cols-2">
              <TextField name="name" label={t('auth.register.name')} autoComplete="name" />
              <TextField name="phone" type="tel" label={t('auth.register.phone')} autoComplete="tel" inputMode="tel" description={t('auth.register.phoneHelp')} />
            </div>
            <TextField name="email" type="email" label={t('auth.email')} autoComplete="email" inputMode="email" spellCheck={false} />
            <ControlledField name="password" label={t('auth.password')} description={t('auth.register.passwordHelp')} render={({ field, id, invalid, describedBy }) => (
              <PasswordInput id={id} autoComplete="new-password" aria-invalid={invalid || undefined} aria-describedby={describedBy} {...field} />
            )} />
            <Consent name="terms" required>{t('auth.register.terms')}</Consent>
            <Consent name="marketing">{t('auth.register.marketing')}</Consent>
            <Button type="submit" size="lg" className="w-full" disabled={register.isPending}>
              {register.isPending && <Loader2 aria-hidden className="animate-spin" />}
              {accountType === 'business' ? t('common.continue') : t('auth.register.submit')}
            </Button>
            <p className="text-center text-[15px]">
              {t('auth.register.haveAccount')} <Link to={`/hyr${params.get('next') ? `?next=${encodeURIComponent(params.get('next'))}` : ''}`} preventScrollReset className="underline underline-offset-2">{t('auth.login.submit')}</Link>
            </p>
          </form>
        </FormProvider>
      ) : (
        <FormProvider {...step2}>
          <form noValidate onSubmit={onStep2} className="grid gap-4">
            <ErrorSummary errors={step2.formState.errors} submitCount={step2.formState.submitCount} />
            {errorKey && <AuthAlert>{t(errorKey)}</AuthAlert>}
            <TextField name="company" label={t('auth.register.company')} autoComplete="organization" />
            <ControlledField name="country" label={t('auth.register.country')} render={({ field, id, describedBy, invalid }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id={id} aria-describedby={describedBy} aria-invalid={invalid || undefined}><SelectValue /></SelectTrigger>
                <SelectContent>{COUNTRIES.map((c) => <SelectItem key={c} value={c}>{countryName(c)}</SelectItem>)}</SelectContent>
              </Select>
            )} />
            <TextField
              name="taxNumber"
              label={country === 'AL' ? t('auth.register.nipt') : country === 'XK' ? t('auth.register.nui') : t('auth.register.taxNumber')}
              autoComplete="off"
              spellCheck={false}
              className="[&_input]:font-mono [&_input]:uppercase"
              description={country === 'AL' ? t('auth.register.niptHelp') : undefined}
            />
            <TextField name="eori" label="EORI" optional autoComplete="off" spellCheck={false} className="[&_input]:font-mono [&_input]:uppercase" description={t('auth.register.eoriHelp')} />
            <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="outline" size="lg" onClick={() => setStep(1)}>{t('common.back')}</Button>
              <Button type="submit" size="lg" disabled={register.isPending}>
                {register.isPending && <Loader2 aria-hidden className="animate-spin" />}
                {t('auth.register.submit')}
              </Button>
            </div>
          </form>
        </FormProvider>
      )}
    </AuthCard>
  )
}
