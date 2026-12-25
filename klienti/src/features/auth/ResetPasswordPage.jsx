import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Loader2 } from 'lucide-react'
import { forgotSchema, resetPasswordSchema } from './schemas'
import * as api from '@/lib/api'
import { authErrorKey } from './authErrors'
import { AuthCard, AuthAlert } from './AuthCard'
import { PasswordInput } from './PasswordInput'
import { TextField, ControlledField } from '@/components/form'
import { Button } from '@/components/shadcn/button'

/**
 * Without a token: ask for the email and always show the same confirmation.
 * With ?token=…: set a new password.
 */
export default function ResetPasswordPage() {
  const [params] = useSearchParams()
  const token = params.get('token')
  return token ? <SetNewPassword token={token} /> : <RequestReset />
}

function RequestReset() {
  const { t } = useTranslation()
  const [sent, setSent] = useState(false)
  const form = useForm({ resolver: zodResolver(forgotSchema), mode: 'onTouched', defaultValues: { email: '' } })
  const m = useMutation({ mutationFn: api.forgotPassword })
  const onSubmit = form.handleSubmit((v) => {
    // Same confirmation whatever the answer, so the page never reveals whether an account exists.
    m.mutate(v, { onSettled: (_d, e) => { if (!e || e.code !== 'network') setSent(true) } })
  })
  if (sent) {
    return (
      <AuthCard title={t('auth.reset.sentTitle')}>
        <div className="grid gap-4" role="status">
          <p>{t('auth.reset.sentBody')}</p>
          <Button asChild variant="light"><Link to="/hyr" preventScrollReset>{t('auth.reset.backToLogin')}</Link></Button>
        </div>
      </AuthCard>
    )
  }
  return (
    <AuthCard title={t('auth.reset.title')} subtitle={t('auth.reset.subtitle')}>
      <FormProvider {...form}>
        <form noValidate onSubmit={onSubmit} className="grid gap-4">
          {m.error?.code === 'network' && <AuthAlert>{t('auth.errors.network')}</AuthAlert>}
          <TextField name="email" type="email" label={t('auth.email')} autoComplete="username" inputMode="email" />
          <Button type="submit" size="lg" className="w-full" disabled={m.isPending}>
            {m.isPending && <Loader2 aria-hidden className="animate-spin" />}
            {t('auth.reset.submit')}
          </Button>
          <p className="text-center text-[15px]"><Link className="underline underline-offset-2" preventScrollReset to="/hyr">{t('auth.reset.backToLogin')}</Link></p>
        </form>
      </FormProvider>
    </AuthCard>
  )
}

function SetNewPassword({ token }) {
  const { t } = useTranslation()
  const form = useForm({ resolver: zodResolver(resetPasswordSchema), mode: 'onTouched', defaultValues: { password: '', confirm: '' } })
  const m = useMutation({ mutationFn: (v) => api.resetPassword({ token, password: v.password }) })
  if (m.isSuccess) {
    return (
      <AuthCard title={t('auth.reset.doneTitle')}>
        <div className="grid gap-4" role="status">
          <p>{t('auth.reset.doneBody')}</p>
          <Button asChild variant="light"><Link to="/hyr" preventScrollReset>{t('auth.login.submit')}</Link></Button>
        </div>
      </AuthCard>
    )
  }
  return (
    <AuthCard title={t('auth.reset.newTitle')}>
      <FormProvider {...form}>
        <form noValidate onSubmit={form.handleSubmit((v) => m.mutate(v))} className="grid gap-4">
          {m.error && <AuthAlert>{t(authErrorKey(m.error))}</AuthAlert>}
          <ControlledField name="password" label={t('auth.reset.newPassword')} description={t('auth.register.passwordHelp')} render={({ field, id, invalid, describedBy }) => (
            <PasswordInput id={id} autoComplete="new-password" aria-invalid={invalid || undefined} aria-describedby={describedBy} {...field} />
          )} />
          <ControlledField name="confirm" label={t('auth.reset.confirm')} render={({ field, id, invalid, describedBy }) => (
            <PasswordInput id={id} autoComplete="new-password" aria-invalid={invalid || undefined} aria-describedby={describedBy} {...field} />
          )} />
          <Button type="submit" size="lg" className="w-full" disabled={m.isPending}>{t('auth.reset.save')}</Button>
        </form>
      </FormProvider>
    </AuthCard>
  )
}
