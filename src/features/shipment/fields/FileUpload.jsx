import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FileText, Upload, X } from 'lucide-react'
import { Button } from '@/components/shadcn/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/shadcn/select'
import { FieldError } from '@/components/shadcn/field'
import { sniffFileType, fileMetaSchema } from '@/features/shipment/schemas/fields'
import { LIMITS } from '@/features/shipment/schemas/constants'
import { formatNumber } from '@/lib/format'

const DOC_KINDS = ['invoice', 'packingList', 'origin', 'sds']

/**
 * Uploads: commercial invoice, packing list, certificate of origin, safety data sheet.
 * Files stay in memory only (never in browser storage). Content type is sniffed from bytes.
 */
export function FileUpload({ id, value = [], onChange, files, describedBy }) {
  const { t } = useTranslation()
  const inputRef = useRef(null)
  const [kind, setKind] = useState('invoice')
  const [rejected, setRejected] = useState([])

  const add = async (list) => {
    const metas = []
    const bad = []
    for (const file of Array.from(list)) {
      const meta = { id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, name: file.name, size: file.size, type: file.type, sniffed: await sniffFileType(file), kind }
      const ok = fileMetaSchema.safeParse(meta)
      if (ok.success) { metas.push(meta); files.current.set(meta.id, file) } else bad.push({ name: file.name, message: ok.error.issues[0].message })
    }
    const next = [...value, ...metas]
    if (next.length > LIMITS.files.maxCount) {
      bad.push({ name: '', message: 'v.file_count' })
      metas.slice(LIMITS.files.maxCount - value.length).forEach((m) => files.current.delete(m.id))
      onChange(next.slice(0, LIMITS.files.maxCount))
    } else onChange(next)
    setRejected(bad)
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-end gap-2">
        <div className="grid min-w-56 flex-1 gap-1.5">
          <label htmlFor={`${id}-kind`} className="text-[14px] font-medium">{t('wizard.parties.docKind')}</label>
          <Select value={kind} onValueChange={setKind}>
            <SelectTrigger id={`${id}-kind`}><SelectValue /></SelectTrigger>
            <SelectContent>{DOC_KINDS.map((k) => <SelectItem key={k} value={k}>{t(`docs.${k}`)}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <input
          ref={inputRef}
          id={id}
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
          className="sr-only"
          aria-describedby={describedBy}
          onChange={(e) => { add(e.target.files); e.target.value = '' }}
        />
        <Button type="button" variant="outline" onClick={() => inputRef.current?.click()}>
          <Upload aria-hidden />
          {t('wizard.parties.chooseFiles')}
        </Button>
      </div>
      <p className="text-[13px] text-nardo-deep">{t('wizard.parties.filesHelp')}</p>
      {rejected.map((r, i) => <FieldError key={i} message={r.message} values={{ name: r.name }} />)}
      {value.length > 0 && (
        <ul className="grid gap-2">
          {value.map((f) => (
            <li key={f.id} className="flex items-center gap-3 rounded-[6px] border border-mist bg-white px-3 py-2">
              <FileText aria-hidden className="size-4 shrink-0" />
              <span className="min-w-0 flex-1 truncate text-[14px]">{f.name}</span>
              <span className="text-eyebrow text-nardo-deep">{t(`docs.${f.kind}`)}</span>
              <span className="font-mono text-[12px] text-nardo-deep num">{formatNumber(f.size / 1024 / 1024, { max: 1 })} MB</span>
              <Button type="button" variant="ghost" size="icon" onClick={() => { files.current.delete(f.id); onChange(value.filter((x) => x.id !== f.id)) }}>
                <X aria-hidden />
                <span className="sr-only">{t('wizard.parties.removeFile', { name: f.name })}</span>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
