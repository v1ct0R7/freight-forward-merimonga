import { useState } from 'react'
import { useForm, FormProvider } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-react'
import { listAddresses, createAddress, updateAddress, deleteAddress } from '@/lib/api'
import { partySchema } from '@/features/shipment/schemas/shipment'
import { PartyFields } from './PartyFields'
import { PageHeader } from './PageHeader'
import { QueryState } from './QueryState'
import { TextField, ErrorSummary } from '@/components/form'
import { applyServerErrors } from '@/components/formUtils'
import { Button } from '@/components/shadcn/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose } from '@/components/shadcn/dialog'
import { countryName } from '@/lib/format'

const addressSchema = z.object({ label: z.string().trim().min(2, { message: 'v.required' }) }).and(partySchema)
const empty = { label: '', kind: 'business', company: '', contact: '', phone: '', email: '', street: '', city: '', postalCode: '', country: 'AL', taxNumber: '', eori: '' }

function AddressDialog({ open, onOpenChange, address }) {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const form = useForm({ resolver: zodResolver(addressSchema), mode: 'onTouched', values: address ? { ...empty, ...address } : empty })
  const save = useMutation({
    // The backend geocodes and stores the address (permanent geocoding, Mapbox terms).
    mutationFn: (v) => (address ? updateAddress(address.id, v) : createAddress(v)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['addresses'] }); toast.success(t('addresses.saved')); onOpenChange(false) },
    onError: (e) => { if (!applyServerErrors(form.setError, e.fieldErrors)) toast.error(t('errors.server')) },
  })
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{address ? t('addresses.edit') : t('addresses.add')}</DialogTitle>
          <DialogDescription>{t('addresses.dialogHelp')}</DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form noValidate onSubmit={form.handleSubmit((v) => save.mutate(v))} className="grid gap-4">
            <ErrorSummary errors={form.formState.errors} submitCount={form.formState.submitCount} />
            <TextField name="label" label={t('addresses.label')} description={t('addresses.labelHelp')} />
            <PartyFields />
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="outline">{t('common.cancel')}</Button></DialogClose>
              <Button type="submit" variant="dark" disabled={save.isPending}>{save.isPending && <Loader2 aria-hidden className="animate-spin" />}{t('common.save')}</Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  )
}

export default function AddressesPage() {
  const { t } = useTranslation()
  const qc = useQueryClient()
  const q = useQuery({ queryKey: ['addresses'], queryFn: listAddresses })
  const [editing, setEditing] = useState(null)
  const [open, setOpen] = useState(false)
  const [toDelete, setToDelete] = useState(null)
  const del = useMutation({
    mutationFn: (id) => deleteAddress(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['addresses'] }); setToDelete(null); toast(t('addresses.deleted')) },
  })
  return (
    <div className="px-4 pt-6 pb-16 sm:px-8">
      <PageHeader eyebrow={t('portal.nav.addresses')} title={t('addresses.title')} actions={<Button onClick={() => { setEditing(null); setOpen(true) }}><Plus aria-hidden />{t('addresses.add')}</Button>} />
      <div className="mt-6">
        <QueryState query={q}>
          {(d) => d.items.length === 0 ? (
            <div className="rounded-[10px] border border-mist bg-white p-8 text-center">
              <p className="text-lg">{t('addresses.empty')}</p>
              <p className="mt-1 text-nardo-deep">{t('addresses.emptyHelp')}</p>
            </div>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
              {d.items.map((a) => (
                <li key={a.id} className="grid gap-2 rounded-[10px] border border-mist bg-white p-5">
                  <h2 className="text-lg">{a.label}</h2>
                  <p className="text-[15px]">{[a.company, a.contact].filter(Boolean).join(', ')}</p>
                  <p className="text-[15px] text-nardo-deep">{a.street}, {a.postalCode} {a.city}, {countryName(a.country)}</p>
                  <p className="font-mono text-[13px] text-nardo-deep">{a.phone} · {a.email}</p>
                  <div className="mt-2 flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => { setEditing(a); setOpen(true) }} aria-label={`${t('common.edit')}: ${a.label}`}><Pencil aria-hidden />{t('common.edit')}</Button>
                    <Button variant="ghost" size="sm" onClick={() => setToDelete(a)} aria-label={`${t('common.delete')}: ${a.label}`}><Trash2 aria-hidden />{t('common.delete')}</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </QueryState>
      </div>
      <AddressDialog open={open} onOpenChange={setOpen} address={editing} />
      <Dialog open={Boolean(toDelete)} onOpenChange={(o) => !o && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('addresses.deleteTitle')}</DialogTitle>
            <DialogDescription>{t('addresses.deleteBody', { label: toDelete?.label })}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">{t('common.cancel')}</Button></DialogClose>
            <Button variant="destructive" onClick={() => del.mutate(toDelete.id)} disabled={del.isPending}>{t('common.delete')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
