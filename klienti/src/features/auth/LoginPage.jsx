import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm, FormProvider, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Loader2 } from 'lucide-react'
import { loginSchema } from './schemas'
import { useLogin, safeNext } from './session'
import { authErrorKey } from './authErrors'
import { AuthCard, AuthAlert } from './AuthCard'
import { PasswordInput } from './PasswordInput'
import { TextField } from '@/components/form'
import { useFieldA11y } from '@/components/formUtils'
import { Field, FieldLabel, FieldError } from '@/components/shadcn/field'
import { Checkbox } from '@/components/shadcn/checkbox'
import { Button } from '@/components/shadcn/button'

function PasswordField() {
  const { t } = useTranslation()
  const a = useFieldA11y('password')
  return (
    <Field>
      <div className="flex items-baseline justify-between gap-2">
        <FieldLabel htmlFor={a.id}>{t('auth.password')}</FieldLabel>
        <Link to="/rivendos-fjalekalimin" preventScrollReset className="inline-flex min-h-6 items-center text-[13px] text-white underline underline-offset-2">{t('auth.forgot')}</Link>
      </div>
      <Controller name="password" render={({ field }) => (
        <PasswordInput id={a.id} autoComplete="current-password" aria-invalid={a.invalid || undefined} aria-describedby={a.describedBy} {...field} />
      )} />
      <FieldError id={`${a.id}-err`} message={a.error?.message} />
    </Field>
  )
}

export default function LoginPage() {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const login = useLogin()
  const form = useForm({ resolver: zodResolver(loginSchema), mode: 'onTouched', defaultValues: { email: '', password: '', remember: false } })
  const expired = params.get('arsye') === 'skadoi'
  const errorKey = authErrorKey(login.error)

  const onSubmit = form.handleSubmit((values) => {
    login.mutate(values, { onSuccess: () => navigate(safeNext(params.get('next')) ?? '/app', { replace: true }) })
  })

  return (
    <AuthCard title={t('auth.login.title')} subtitle={t('auth.login.subtitle')}>
      <FormProvider {...form}>
        <form noValidate onSubmit={onSubmit} className="grid gap-4" aria-describedby={errorKey ? 'login-error' : undefined}>
          {expired && !errorKey && <AuthAlert tone="info">{t('auth.expired')}</AuthAlert>}
          {errorKey && <AuthAlert id="login-error">{t(errorKey)}</AuthAlert>}
          <TextField name="email" type="email" label={t('auth.email')} autoComplete="username" inputMode="email" spellCheck={false} />
          <PasswordField />
          <Controller name="remember" render={({ field }) => (
            <label className="flex min-h-11 items-center gap-3 text-[15px]">
              <Checkbox checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} />
              {t('auth.remember')}
            </label>
          )} />
          <Button type="submit" size="lg" disabled={login.isPending} className="mt-1 w-full">
            {login.isPending && <Loader2 aria-hidden className="animate-spin" />}
            {login.isPending ? t('auth.login.pending') : t('auth.login.submit')}
          </Button>
          <p className="text-center text-[15px] text-white/92">
            {t('auth.login.noAccount')}{' '}
            <Link to={`/regjistrohu${params.get('next') ? `?next=${encodeURIComponent(params.get('next'))}` : ''}`} preventScrollReset className="text-white underline underline-offset-2">{t('auth.login.register')}</Link>
          </p>
        </form>
      </FormProvider>
    </AuthCard>
  )
}
