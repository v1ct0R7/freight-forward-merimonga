import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useForm, FormProvider, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { ArrowLeft, ArrowRight, Loader2, Send, ChevronUp } from 'lucide-react'
import { STEPS, makeStepSchemas, makeFullSchema } from '../schemas/shipment'
import { useSession } from '@/features/auth/session'
import { useDraftStore } from '../draftStore'
import { defaultValues, mergeDraft } from './defaults'
import { Stepper } from './Stepper'
import { StepRoute } from './StepRoute'
import { StepPackages } from './StepPackages'
import { StepGoods } from './StepGoods'
import { StepParties } from './StepParties'
import { StepReview } from './StepReview'
import { ResultPanel } from '@/features/quote/components/ResultPanel'
import { chargeableText } from '@/features/quote/components/chargeableText'
import { useModesConfig } from '@/features/quote/useModesConfig'
import { estimateFor, priceFor, serializeQuote } from '@/features/quote/compute'
import { quoteDifference } from '@/features/quote/engine/quote'
import { ErrorSummary } from '@/components/form'
import { applyServerErrors, flattenErrors } from '@/components/formUtils'
import { Button } from '@/components/shadcn/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/shadcn/sheet'
import { createQuote, createShipment, uploadDocument, newIdempotencyKey } from '@/lib/api'
import { PageHeader } from '@/features/portal/PageHeader'

function useDebounced(value, ms) {
  const [v, setV] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setV(value), ms)
    return () => clearTimeout(id)
  }, [value, ms])
  return v
}

/** Runs fn; an engine error (incomplete input) gives null instead. */
function orNull(fn) {
  try {
    return fn()
  } catch {
    return null
  }
}

/** Result panel fed by the live form values, recalculated 150 ms after typing stops. */
function LiveResult({ cfg, mobile }) {
  const { t } = useTranslation()
  const values = useWatch()
  const snapshot = JSON.stringify({ r: values.route, p: values.packages, g: values.goods })
  const debounced = useDebounced(snapshot, 150)
  const { estimate, price } = useMemo(() => {
    const v = JSON.parse(debounced)
    const vals = { route: v.r, packages: v.p, goods: v.g }
    return { estimate: estimateFor(vals, cfg), price: orNull(() => priceFor(vals, cfg)) }
  }, [debounced, cfg])
  const single = estimate && !estimate.recommend ? estimate.results[0] : null

  if (!mobile) return <ResultPanel estimate={estimate} price={price} className="lg:sticky lg:top-6" />

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-nardo-deep text-white lg:hidden">
      <Sheet>
        <div className="flex items-center justify-between gap-3 px-4 py-2" style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}>
          <div className="min-w-0">
            <p className="text-[12px] text-white/80">{t('result.chargeable')}</p>
            <p className="truncate font-mono text-lg num" data-testid="chargeable-mobile">{single ? chargeableText(single, t) : '—'}</p>
          </div>
          <SheetTrigger asChild>
            <Button type="button" variant="light" size="sm"><ChevronUp aria-hidden />{t('result.showFull')}</Button>
          </SheetTrigger>
        </div>
        <SheetContent side="bottom" className="bg-fog p-3 pt-14">
          <SheetTitle className="sr-only">{t('result.title')}</SheetTitle>
          <ResultPanel estimate={estimate} price={price} />
        </SheetContent>
      </Sheet>
    </div>
  )
}

export default function WizardPage() {
  const { t } = useTranslation()
  const { user } = useSession()
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [params] = useSearchParams()
  const saveDraft = useDraftStore((s) => s.saveDraft)
  const clearDraft = useDraftStore((s) => s.clearDraft)
  const [initial] = useState(() => {
    const draft = useDraftStore.getState().getDraft(user.id)
    const preset = params.get('menyra')
    const base = defaultValues(preset)
    const values = mergeDraft(base, draft?.values)
    if (draft && preset && ['road', 'sea', 'air'].includes(preset)) { values.route.mode = base.route.mode; values.route.service = base.route.service }
    return { values, step: draft?.step ?? 0, restored: Boolean(draft) }
  })
  const [stepIndex, setStepIndex] = useState(initial.step)
  const [attempts, setAttempts] = useState(0)
  const stepRef = useRef(STEPS[initial.step])
  const filesRef = useRef(new Map())
  const idemRef = useRef(null)
  const headingRef = useRef(null)
  const { cfg } = useModesConfig()

  const form = useForm({
    defaultValues: initial.values,
    mode: 'onTouched',
    reValidateMode: 'onChange',
    shouldFocusError: true,
    resolver: (values, ctx, opts) => {
      const schema = stepRef.current === 'all' ? makeFullSchema(values) : makeStepSchemas(values)[stepRef.current]
      return zodResolver(schema)(values, ctx, opts)
    },
  })

  useEffect(() => {
    if (initial.restored) {
      toast(t('wizard.draftRestored'), {
        action: { label: t('wizard.startOver'), onClick: () => { clearDraft(user.id); form.reset(defaultValues(params.get('menyra'))); setStepIndex(0); stepRef.current = STEPS[0] } },
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Autosave per user (sanitised: no tax numbers, EORI or files).
  useEffect(() => {
    let timer
    const unsubscribe = form.subscribe({
      formState: { values: true },
      callback: ({ values }) => {
        clearTimeout(timer)
        timer = setTimeout(() => saveDraft(user.id, values, stepIndex), 400)
      },
    })
    return () => { unsubscribe(); clearTimeout(timer) }
  }, [form, saveDraft, user.id, stepIndex])

  const go = (i) => {
    stepRef.current = STEPS[i]
    setStepIndex(i)
    setAttempts(0)
    form.clearErrors()
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0 })
      headingRef.current?.focus()
    })
  }

  const next = async () => {
    stepRef.current = STEPS[stepIndex]
    const ok = await form.trigger(undefined, { shouldFocus: true })
    if (ok) go(stepIndex + 1)
    else setAttempts((a) => a + 1)
  }

  const submit = useMutation({
    mutationFn: async (values) => {
      const documents = []
      for (const meta of values.parties.documents ?? []) {
        const file = filesRef.current.get(meta.id)
        if (file) documents.push(await uploadDocument(file, meta.kind))
      }
      idemRef.current ??= newIdempotencyKey()
      const payload = { values: { ...values, parties: { ...values.parties, documents: documents.map((d) => d.id) } } }
      // Only the mock has prices to accept; the real backend saves the order right away.
      return window.__DERGESA_MOCKS__ ? createQuote(payload, idemRef.current) : createShipment(payload, idemRef.current)
    },
    onSuccess: (quote, values) => {
      if (quote.shipmentId) {
        idemRef.current = null
        clearDraft(user.id)
        qc.invalidateQueries({ queryKey: ['shipments'] })
        toast.success(t('wizard.saved', { number: quote.number }))
        navigate(`/app/dergesat/${quote.shipmentId}`)
        return
      }
      const local = orNull(() => serializeQuote(priceFor(values, cfg)))
      const diff = quoteDifference(local?.total, quote.quote?.total ?? local?.total)
      // The server's number is final; record any difference without personal data.
      if (diff) console.info('[quote] local estimate differs from server', { quoteId: quote.id, ...diff })
      idemRef.current = null
      clearDraft(user.id)
      navigate(`/app/oferta/${quote.id}`)
    },
    onError: (e) => {
      if (applyServerErrors(form.setError, e.fieldErrors)) return
      toast.error(e.code === 'network' ? t('errors.network') : t('errors.server'))
    },
  })

  const onFinal = () => {
    stepRef.current = 'all'
    form.handleSubmit(
      (values) => submit.mutate(values),
      (errors) => {
        const first = flattenErrors(errors)[0]
        const stepOfError = first ? STEPS.indexOf(first.name.split('.')[0] === 'review' ? 'review' : first.name.split('.')[0]) : stepIndex
        if (stepOfError >= 0 && stepOfError !== stepIndex) {
          stepRef.current = STEPS[stepOfError]
          setStepIndex(stepOfError)
          setTimeout(() => form.trigger(undefined, { shouldFocus: true }), 50)
        }
        setAttempts((a) => a + 1)
      },
    )()
  }

  const step = STEPS[stepIndex]
  const last = stepIndex === STEPS.length - 1

  return (
    <FormProvider {...form}>
      <div className="px-4 pt-6 pb-32 sm:px-8 lg:pb-12">
        <PageHeader title={t('wizard.title')} eyebrow={t('wizard.eyebrow')} />
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_420px]">
          <form noValidate onSubmit={(e) => { e.preventDefault(); if (last) onFinal(); else next() }} className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-6" aria-labelledby="step-title">
            <Stepper steps={STEPS} current={stepIndex} onGo={(i) => i < stepIndex && go(i)} />
            <div className="flex items-baseline justify-between gap-3">
              <h2 id="step-title" ref={headingRef} tabIndex={-1} className="text-title outline-none">
                <span className="sr-only">{t('wizard.stepOf', { n: stepIndex + 1, total: STEPS.length })}: </span>
                {t(`wizard.steps.${step}`)}
              </h2>
              <span className="font-mono text-[12px] text-nardo-deep">{stepIndex + 1} / {STEPS.length}</span>
            </div>
            <ErrorSummary errors={form.formState.errors} submitCount={attempts} />
            {step === 'route' && <StepRoute />}
            {step === 'packages' && <StepPackages />}
            {step === 'goods' && <StepGoods />}
            {step === 'parties' && <StepParties files={filesRef} />}
            {step === 'review' && <StepReview onEdit={(s) => go(STEPS.indexOf(s))} />}
            <div className="flex items-center justify-between gap-3 border-t border-mist pt-5">
              {stepIndex > 0 ? (
                <Button type="button" variant="outline" onClick={() => go(stepIndex - 1)}><ArrowLeft aria-hidden />{t('common.back')}</Button>
              ) : <span />}
              {last ? (
                <Button type="submit" size="lg" disabled={submit.isPending} data-testid="request-quote">
                  {submit.isPending ? <Loader2 aria-hidden className="animate-spin" /> : <Send aria-hidden />}
                  {submit.isPending ? t('wizard.sending') : t(window.__DERGESA_MOCKS__ ? 'wizard.requestQuote' : 'wizard.sendOrder')}
                </Button>
              ) : (
                <Button type="submit" variant="dark" size="lg">{t('common.continue')}<ArrowRight aria-hidden /></Button>
              )}
            </div>
          </form>
          <aside aria-label={t('result.title')} className="hidden lg:block">
            <LiveResult cfg={cfg} />
          </aside>
        </div>
      </div>
      <LiveResult cfg={cfg} mobile />
    </FormProvider>
  )
}
