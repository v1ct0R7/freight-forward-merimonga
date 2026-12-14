/** Sample places with real city coordinates, used by the /geocode mock and sample shipments. */
export const PLACES = [
  { id: 'tirane', label: 'Tiranë, Shqipëri', city: 'Tiranë', country: 'AL', lat: 41.3275, lng: 19.8187 },
  { id: 'durres', label: 'Durrës, Shqipëri', city: 'Durrës', country: 'AL', lat: 41.3246, lng: 19.4565 },
  { id: 'durres-port', label: 'Porti i Durrësit, Shqipëri', city: 'Durrës', country: 'AL', lat: 41.3133, lng: 19.445 },
  { id: 'rinas', label: 'Aeroporti i Tiranës (TIA), Rinas', city: 'Rinas', country: 'AL', lat: 41.4147, lng: 19.7206 },
  { id: 'shkoder', label: 'Shkodër, Shqipëri', city: 'Shkodër', country: 'AL', lat: 42.0683, lng: 19.5126 },
  { id: 'vlore', label: 'Vlorë, Shqipëri', city: 'Vlorë', country: 'AL', lat: 40.466, lng: 19.4914 },
  { id: 'elbasan', label: 'Elbasan, Shqipëri', city: 'Elbasan', country: 'AL', lat: 41.1125, lng: 20.0822 },
  { id: 'korce', label: 'Korçë, Shqipëri', city: 'Korçë', country: 'AL', lat: 40.6186, lng: 20.7808 },
  { id: 'prishtine', label: 'Prishtinë, Kosovë', city: 'Prishtinë', country: 'XK', lat: 42.6629, lng: 21.1655 },
  { id: 'prizren', label: 'Prizren, Kosovë', city: 'Prizren', country: 'XK', lat: 42.2139, lng: 20.7397 },
  { id: 'peje', label: 'Pejë, Kosovë', city: 'Pejë', country: 'XK', lat: 42.6593, lng: 20.2887 },
  { id: 'shkup', label: 'Shkup, Maqedoni e Veriut', city: 'Shkup', country: 'MK', lat: 41.9981, lng: 21.4254 },
  { id: 'bari', label: 'Bari, Itali', city: 'Bari', country: 'IT', lat: 41.1171, lng: 16.8719 },
  { id: 'ancona', label: 'Ancona, Itali', city: 'Ancona', country: 'IT', lat: 43.6158, lng: 13.5189 },
  { id: 'milano', label: 'Milano, Itali', city: 'Milano', country: 'IT', lat: 45.4642, lng: 9.19 },
  { id: 'frankfurt', label: 'Frankfurt, Gjermani', city: 'Frankfurt', country: 'DE', lat: 50.1109, lng: 8.6821 },
  { id: 'selanik', label: 'Selanik, Greqi', city: 'Selanik', country: 'GR', lat: 40.6401, lng: 22.9444 },
  { id: 'stamboll', label: 'Stamboll, Turqi', city: 'Stamboll', country: 'TR', lat: 41.0082, lng: 28.9784 },
  { id: 'shangai', label: 'Shangai, Kinë', city: 'Shangai', country: 'CN', lat: 31.2304, lng: 121.4737 },
]

export function findPlace(id) {
  return PLACES.find((p) => p.id === id)
}
