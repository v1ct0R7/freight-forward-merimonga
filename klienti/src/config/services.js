/**
 * Additional services. Content from the brief (section 6.7). The company must
 * confirm which ones it actually offers (section 16.5): set enabled to false to hide.
 */
export const SERVICES = [
  { id: 'customs', enabled: true, needsConfirmation: true },
  { id: 'insurance', enabled: true, needsConfirmation: true },
  { id: 'warehousing', enabled: true, needsConfirmation: true },
  { id: 'dangerous', enabled: true, needsConfirmation: true },
  { id: 'temperature', enabled: true, needsConfirmation: true },
]

/** Prohibited goods list. MISSING (section 16.5): the FAQ points to the team until supplied. */
export const PROHIBITED_GOODS = []
