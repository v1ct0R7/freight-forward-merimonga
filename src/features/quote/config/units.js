/**
 * Container and trailer types. Typical internal dimensions per ISO 668 / common
 * carrier sheets. Payload also depends on road limits in each country.
 * MUST be replaced with the carrier's own specification sheet (status "needs-confirmation").
 */
const META = {
  source: 'Typical ISO 668 dry-van / 13.6 m tautliner values. Replace with the carrier specification sheet.',
  validFrom: '2026-01-01',
  validTo: null,
  version: '2026.1-typical',
  status: 'needs-confirmation',
}

export const UNIT_TYPES = [
  { id: '20DV', mode: 'sea', lengthCm: '589.8', widthCm: '235.2', heightCm: '239.3', doorWidthCm: '234.0', doorHeightCm: '228.0', volumeM3: '33.2', maxPayloadKg: '28200', ...META },
  { id: '40DV', mode: 'sea', lengthCm: '1203.2', widthCm: '235.2', heightCm: '239.3', doorWidthCm: '234.0', doorHeightCm: '228.0', volumeM3: '67.7', maxPayloadKg: '26700', ...META },
  { id: '40HC', mode: 'sea', lengthCm: '1203.2', widthCm: '235.2', heightCm: '269.8', doorWidthCm: '234.0', doorHeightCm: '258.5', volumeM3: '76.3', maxPayloadKg: '26500', ...META },
  { id: 'TRAILER136', mode: 'road', lengthCm: '1360', widthCm: '248', heightCm: '270', doorWidthCm: '248', doorHeightCm: '270', volumeM3: '91', maxPayloadKg: '24000', ...META },
]
