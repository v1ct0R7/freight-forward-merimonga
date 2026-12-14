/**
 * Validation constants shared with the backend. Keep this file free of imports
 * so the backend can copy or import it as-is.
 */
export const LIMITS = Object.freeze({
  quantity: { min: 1, max: 9999 },
  dimension: { maxDecimals: 1, maxCm: 1360 },
  weight: { maxDecimals: 2, warnAboveKg: 1000 },
  density: { warnBelowKgM3: 10, warnAboveKgM3: 8000 },
  email: { max: 254 },
  temperature: { min: -30, max: 30 },
  files: {
    maxBytes: 10 * 1024 * 1024,
    maxCount: 10,
    types: ['application/pdf', 'image/jpeg', 'image/png'],
    extensions: ['pdf', 'jpg', 'jpeg', 'png'],
  },
  password: { min: 12, max: 128 },
  text: { description: 500, name: 120, address: 200 },
})

/**
 * Per-service piece limits (length/width/height cm, weight kg). MISSING: supplied
 * by the company per carrier. While null, no service warning or block applies.
 */
export const SERVICE_LIMITS = Object.freeze({
  'road-ltl': null,
  'road-ftl': null,
  'sea-lcl': null,
  'sea-fcl': null,
  'air-standard': null,
  'air-express': null,
})

/** Time zone per origin country, used to check the ready date. */
export const COUNTRY_TIME_ZONES = Object.freeze({
  AL: 'Europe/Tirane',
  XK: 'Europe/Belgrade',
  MK: 'Europe/Skopje',
  ME: 'Europe/Podgorica',
  RS: 'Europe/Belgrade',
  GR: 'Europe/Athens',
  IT: 'Europe/Rome',
  DE: 'Europe/Berlin',
  TR: 'Europe/Istanbul',
  CN: 'Asia/Shanghai',
  GB: 'Europe/London',
  US: 'America/New_York',
})

export const PACKAGING_TYPES = ['box', 'pallet', 'crate', 'drum', 'bag', 'roll', 'other']
export const PALLET_PRESETS = Object.freeze({
  euro: { length: '120', width: '80' },
  industrial: { length: '120', width: '100' },
})
export const DG_CLASSES = ['1', '2.1', '2.2', '2.3', '3', '4.1', '4.2', '4.3', '5.1', '5.2', '6.1', '6.2', '7', '8', '9']
export const PACKING_GROUPS = ['I', 'II', 'III']
export const GOODS_CONDITIONS = ['new', 'used', 'personal']
export const COUNTRIES = ['AL', 'XK', 'MK', 'ME', 'RS', 'GR', 'IT', 'DE', 'AT', 'CH', 'FR', 'NL', 'BE', 'ES', 'TR', 'GB', 'US', 'CN']
