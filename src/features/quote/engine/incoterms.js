import { INCOTERMS, INCOTERM_STAGES, CONTAINER_SUGGESTED } from '../config/incoterms.js'

/** Incoterms valid for a mode. Sea-only terms (FAS FOB CFR CIF) are hidden for road and air. */
export function incotermsForMode(mode) {
  return Object.keys(INCOTERMS).filter((code) => INCOTERMS[code].anyMode || mode === 'sea')
}

export function isIncotermValid(code, mode) {
  return incotermsForMode(mode).includes(code)
}

/** { pickup: 'seller', exportClearance: 'seller', ... } or null for an unknown term. */
export function incotermPayers(code) {
  const term = INCOTERMS[code]
  if (!term) return null
  return Object.fromEntries(INCOTERM_STAGES.map((stage, i) => [stage, term.payers[i]]))
}

/** For containerised sea freight using a sea-only term, suggest FCA, CPT or CIP. */
export function incotermSuggestion(code, mode, service) {
  if (mode === 'sea' && service === 'fcl' && !INCOTERMS[code]?.anyMode) return CONTAINER_SUGGESTED
  return null
}

/** Which Incoterm stage a quote line category belongs to. */
export const CATEGORY_STAGE = {
  pickup: 'pickup',
  export: 'exportClearance',
  freight: 'mainCarriage',
  surcharge: 'mainCarriage',
  insurance: 'insurance',
  import: 'importClearance',
  duties: 'duties',
  delivery: 'delivery',
}

export function payerForCategory(code, category) {
  const payers = incotermPayers(code)
  if (!payers) return null
  return payers[CATEGORY_STAGE[category]] ?? null
}
