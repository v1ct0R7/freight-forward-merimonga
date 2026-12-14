/**
 * Incoterms® 2020. Who pays for each stage. Source: ICC Incoterms® 2020 rules.
 * "seller" pays and arranges; "buyer" pays and arranges.
 * For DAP/DPU insurance is not an obligation of either party; the seller bears the
 * risk until delivery, so we show the seller as the payer if cover is bought.
 */
export const INCOTERM_STAGES = ['pickup', 'exportClearance', 'mainCarriage', 'insurance', 'importClearance', 'duties', 'delivery']

const S = 'seller'
const B = 'buyer'

export const INCOTERMS = Object.freeze({
  EXW: { anyMode: true, payers: [B, B, B, B, B, B, B] },
  FCA: { anyMode: true, payers: [S, S, B, B, B, B, B] },
  CPT: { anyMode: true, payers: [S, S, S, B, B, B, B] },
  CIP: { anyMode: true, payers: [S, S, S, S, B, B, B] },
  DAP: { anyMode: true, payers: [S, S, S, S, B, B, S] },
  DPU: { anyMode: true, payers: [S, S, S, S, B, B, S] },
  DDP: { anyMode: true, payers: [S, S, S, S, S, S, S] },
  FAS: { anyMode: false, payers: [S, S, B, B, B, B, B] },
  FOB: { anyMode: false, payers: [S, S, B, B, B, B, B] },
  CFR: { anyMode: false, payers: [S, S, S, B, B, B, B] },
  CIF: { anyMode: false, payers: [S, S, S, S, B, B, B] },
})

/** For containers, ICC recommends FCA/CPT/CIP over the sea-only terms. */
export const CONTAINER_SUGGESTED = ['FCA', 'CPT', 'CIP']

export const INCOTERMS_META = {
  source: 'ICC Incoterms® 2020',
  validFrom: '2020-01-01',
  validTo: null,
  version: '2020',
}
