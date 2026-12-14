import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Search } from 'lucide-react'
import { Input } from '@/components/shadcn/input'
import { Button } from '@/components/shadcn/button'
import { Field, FieldLabel, FieldDescription } from '@/components/shadcn/field'
import { Seo } from './Seo'

export default function NotFound() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [number, setNumber] = useState('')
  return (
    <section data-nav-theme="light" className="mx-auto grid min-h-[80dvh] max-w-2xl content-center gap-8 px-5 pt-36 pb-24">
      <Seo title={t('notFound.title')} noindex />
      <p className="text-eyebrow text-nardo-deep">404</p>
      <h1 className="text-section">{t('notFound.title')}</h1>
      <p className="measure text-lg text-nardo-deep">{t('notFound.body')}</p>
      <form
        className="grid gap-3"
        onSubmit={(e) => { e.preventDefault(); if (number.trim()) navigate(`/gjurmo/${encodeURIComponent(number.trim().toUpperCase())}`) }}
      >
        <Field>
          <FieldLabel htmlFor="nf-number">{t('tracking.numberLabel')}</FieldLabel>
          <div className="flex gap-2">
            <Input id="nf-number" className="font-mono" value={number} onChange={(e) => setNumber(e.target.value)} autoComplete="off" spellCheck={false} />
            <Button type="submit" variant="dark"><Search aria-hidden />{t('tracking.search')}</Button>
          </div>
          <FieldDescription>{t('tracking.numberHelp')}</FieldDescription>
        </Field>
      </form>
      <p><Link className="text-signal-deep underline underline-offset-4" to="/">{t('notFound.home')}</Link></p>
    </section>
  )
}
