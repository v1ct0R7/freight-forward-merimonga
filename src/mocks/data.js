import { PLACES } from './places'

const H = 3600_000
const D = 24 * H
const place = (id) => {
  const p = PLACES.find((x) => x.id === id)
  return { id: p.id, city: p.city, country: p.country, lat: p.lat, lng: p.lng, label: p.label }
}

/** Builds a route polyline through city-level stops (straight segments between them). */
function ev(at, status, placeId, noteKey) {
  return { at: new Date(at).toISOString(), status, place: place(placeId), noteKey: noteKey ?? null, timeZone: placeId === 'shangai' ? 'Asia/Shanghai' : placeId === 'stamboll' ? 'Europe/Istanbul' : placeId === 'milano' || placeId === 'bari' || placeId === 'ancona' ? 'Europe/Rome' : placeId === 'frankfurt' ? 'Europe/Berlin' : placeId === 'prishtine' || placeId === 'prizren' || placeId === 'peje' ? 'Europe/Belgrade' : 'Europe/Tirane' }
}

export function buildSampleShipments(userId, now = Date.now()) {
  return [
    {
      id: 's101', number: 'DRG-2026-000101', userId, mode: 'road', service: 'ltl', status: 'in_transit',
      origin: place('prishtine'), destination: place('durres'), createdAt: new Date(now - 3 * D).toISOString(), readyDate: new Date(now - 2 * D).toISOString().slice(0, 10),
      eta: new Date(now + 8 * H).toISOString(), pieces: 4, grossKg: '860', chargeableKg: '1066', total: '412.30', currency: 'EUR',
      stops: [place('prishtine'), place('prizren'), place('durres')],
      position: { lat: 42.03, lng: 20.35, at: new Date(now - 40 * 60_000).toISOString(), progress: 0.58 },
      events: [
        ev(now - 2 * D, 'confirmed', 'prishtine'),
        ev(now - 30 * H, 'picked_up', 'prishtine'),
        ev(now - 26 * H, 'in_transit', 'prizren'),
        ev(now - 40 * 60_000, 'in_transit', 'prizren', 'position'),
      ],
      packages: [{ packaging: 'pallet', quantity: '2', length: '120', width: '80', height: '140', weight: '380', stackable: false }, { packaging: 'box', quantity: '2', length: '60', width: '40', height: '40', weight: '25', stackable: true }],
      documents: [{ id: 'd1', kind: 'invoice', name: 'fatura-shembull.pdf', size: 182000 }],
      parties: { sender: { company: 'Provë Distribucion sh.p.k.', contact: 'Drita Provë', city: 'Prishtinë', country: 'XK' }, receiver: { company: 'Shembull Import shpk', contact: 'Arta Shembull', city: 'Durrës', country: 'AL' } },
      contact: { name: 'Ekipi i operacioneve (shembull)', email: 'operacionet@dergesa.example' },
    },
    {
      id: 's102', number: 'DRG-2026-000102', userId, mode: 'sea', service: 'fcl', status: 'in_customs',
      origin: place('shangai'), destination: place('durres-port'), createdAt: new Date(now - 38 * D).toISOString(), readyDate: new Date(now - 35 * D).toISOString().slice(0, 10),
      eta: new Date(now + 2 * D).toISOString(), pieces: 24, grossKg: '9800', chargeableKg: null, unitType: '20DV', container: 'CSQU3054383', total: '1876.00', currency: 'EUR',
      stops: [place('shangai'), place('durres-port')],
      position: { lat: 41.3133, lng: 19.445, at: new Date(now - 5 * H).toISOString(), progress: 1 },
      events: [
        ev(now - 34 * D, 'picked_up', 'shangai'),
        ev(now - 32 * D, 'in_transit', 'shangai', 'departed'),
        ev(now - 2 * D, 'in_transit', 'durres-port', 'arrived'),
        ev(now - 5 * H, 'in_customs', 'durres-port'),
      ],
      packages: [{ packaging: 'pallet', quantity: '24', length: '120', width: '100', height: '110', weight: '408.33', stackable: true }],
      documents: [{ id: 'd2', kind: 'invoice', name: 'commercial-invoice-sample.pdf', size: 240000 }, { id: 'd3', kind: 'packingList', name: 'packing-list-sample.pdf', size: 95000 }],
      parties: { sender: { company: 'Sample Export Co. (fictional)', contact: 'Li Example', city: 'Shangai', country: 'CN' }, receiver: { company: 'Shembull Import shpk', contact: 'Arta Shembull', city: 'Durrës', country: 'AL' } },
      contact: { name: 'Ekipi i operacioneve (shembull)', email: 'operacionet@dergesa.example' },
    },
    {
      id: 's103', number: 'DRG-2026-000103', userId, mode: 'air', service: 'standard', status: 'delivered',
      origin: place('frankfurt'), destination: place('rinas'), createdAt: new Date(now - 12 * D).toISOString(), readyDate: new Date(now - 11 * D).toISOString().slice(0, 10),
      eta: new Date(now - 9 * D).toISOString(), pieces: 2, grossKg: '20', chargeableKg: '32', total: '168.40', currency: 'EUR',
      stops: [place('frankfurt'), place('rinas')],
      position: { lat: 41.4147, lng: 19.7206, at: new Date(now - 9 * D).toISOString(), progress: 1 },
      events: [ev(now - 11 * D, 'picked_up', 'frankfurt'), ev(now - 10 * D, 'in_transit', 'frankfurt'), ev(now - 10 * D + 3 * H, 'in_customs', 'rinas'), ev(now - 9 * D, 'delivered', 'tirane')],
      packages: [{ packaging: 'box', quantity: '2', length: '60', width: '40', height: '40', weight: '10', stackable: true }],
      documents: [],
      parties: { sender: { company: 'Beispiel GmbH (fictional)', contact: 'Max Example', city: 'Frankfurt', country: 'DE' }, receiver: { company: 'Shembull Import shpk', contact: 'Arta Shembull', city: 'Tiranë', country: 'AL' } },
      contact: { name: 'Ekipi i operacioneve (shembull)', email: 'operacionet@dergesa.example' },
    },
    {
      id: 's104', number: 'DRG-2026-000104', userId, mode: 'road', service: 'ftl', status: 'delayed',
      origin: place('milano'), destination: place('tirane'), createdAt: new Date(now - 6 * D).toISOString(), readyDate: new Date(now - 5 * D).toISOString().slice(0, 10),
      eta: new Date(now + 1 * D).toISOString(), pieces: 33, grossKg: '18500', chargeableKg: null, unitType: 'TRAILER136', total: '2950.00', currency: 'EUR',
      stops: [place('milano'), place('ancona'), place('durres'), place('tirane')],
      position: { lat: 43.6158, lng: 13.5189, at: new Date(now - 5 * H).toISOString(), progress: 0.35 },
      events: [ev(now - 5 * D, 'picked_up', 'milano'), ev(now - 4 * D, 'in_transit', 'ancona'), ev(now - 5 * H, 'delayed', 'ancona', 'ferry')],
      packages: [{ packaging: 'pallet', quantity: '33', length: '120', width: '80', height: '160', weight: '560.61', stackable: false }],
      documents: [{ id: 'd4', kind: 'invoice', name: 'fattura-esempio.pdf', size: 120000 }],
      parties: { sender: { company: 'Esempio Srl (fictional)', contact: 'Giulia Esempio', city: 'Milano', country: 'IT' }, receiver: { company: 'Shembull Import shpk', contact: 'Arta Shembull', city: 'Tiranë', country: 'AL' } },
      contact: { name: 'Ekipi i operacioneve (shembull)', email: 'operacionet@dergesa.example' },
    },
  ]
}
