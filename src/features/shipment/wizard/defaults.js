import { emptyLine } from './emptyLine'
import { emptyParty } from '../fields/emptyParty'
import { SERVICES_BY_MODE } from '@/features/quote/config/chargeable'
import { todayInZone } from '../schemas/fields'

export function defaultValues(presetMode) {
  const mode = ['road', 'sea', 'air'].includes(presetMode) ? presetMode : 'road'
  return {
    route: {
      mode,
      service: SERVICES_BY_MODE[mode][0],
      origin: null,
      destination: null,
      originScope: 'door',
      destinationScope: 'door',
      readyDate: todayInZone('Europe/Tirane'),
      incoterm: 'FCA',
      incotermPlace: '',
    },
    packages: { dimUnit: 'cm', weightUnit: 'kg', weightMode: 'piece', lines: [emptyLine()] },
    goods: {
      description: '', hsCode: '', originCountry: 'AL', value: '', currency: 'EUR', condition: 'new',
      dangerous: false, dg: { unNumber: '', dgClass: '', packingGroup: '', netQuantity: '' },
      lithium: false, temperatureControlled: false, tempMin: '', tempMax: '', fragile: false, oversized: false, insurance: false,
    },
    parties: { sender: emptyParty(), receiver: emptyParty(), notifyEnabled: false, notify: { contact: '', phone: '', email: '' }, documents: [] },
    review: { confirmCorrect: false, confirmNoProhibited: false },
  }
}

/** Restores a saved draft over fresh defaults, so new fields always exist. */
export function mergeDraft(defaults, draft) {
  if (!draft) return defaults
  const out = { ...defaults }
  for (const key of Object.keys(defaults)) {
    out[key] = Array.isArray(defaults[key]) ? draft[key] ?? defaults[key] : { ...defaults[key], ...(draft[key] ?? {}) }
  }
  out.parties = { ...out.parties, sender: { ...defaults.parties.sender, ...(draft.parties?.sender ?? {}) }, receiver: { ...defaults.parties.receiver, ...(draft.parties?.receiver ?? {}) }, documents: [] }
  return out
}
