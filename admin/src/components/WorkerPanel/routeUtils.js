// Helpers for the "coming from" / "going to" filter of the worker board.
// A filter is { origin, destination }, each one "" (everywhere), a country ("AL")
// or a city in a country ("AL|tiran").

export const NO_FILTER = { origin: "", destination: "" };

const countryNames = new Intl.DisplayNames(["en"], { type: "region" });

const countryName = (code) => {
  try {
    return code ? countryNames.of(code) : "Other";
  } catch {
    return code;
  }
};

const countryKey = (place) => place.country || "?";

// The same city can be written in different ways, depending on the language of the customer:
// accents do not count, and Albanian names end in -a or -ë (Tirana / Tiranë)
const cityKey = (place) => {
  const name = place.city.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").trim();
  const isAlbanian = ["AL", "XK"].includes(place.country);
  return `${countryKey(place)}|${isAlbanian ? name.replace(/[ae]$/, "") : name}`;
};

const matchesPlace = (place, value) =>
  !value || (Boolean(place) && (countryKey(place) === value || cityKey(place) === value));

export const matchesRoute = (order, filter) =>
  matchesPlace(order.origin, filter.origin) && matchesPlace(order.destination, filter.destination);

// "Tiranë, AL → Bari, IT", or null for an order added by hand (it has no route)
export const routeLabel = ({ origin, destination }) => {
  if (!origin || !destination) return null;
  const label = (place) => [place.city, place.country].filter(Boolean).join(", ");
  return `${label(origin)} → ${label(destination)}`;
};

// the different routes of some orders
export const routesOf = (orders) => {
  const routes = new Map();
  orders.forEach((order) => {
    const label = routeLabel(order);
    const key = label && `${cityKey(order.origin)}>${cityKey(order.destination)}`;
    if (label && !routes.has(key)) routes.set(key, label);
  });
  return [...routes.values()];
};

// Countries and their cities for one side of the filter ("origin" or "destination"), with how many
// pending orders each one has. Only places that also match the other side are listed, plus the
// selected one, so it stays visible when its last order leaves the pending column.
export const placeOptions = (orders, side, filter) => {
  const others = { ...filter, [side]: "" };
  const selected = filter[side];
  const countries = new Map();

  orders.forEach((order) => {
    const place = order[side];
    if (!place) return;
    const counts = !order.containerId && matchesRoute(order, others) ? 1 : 0;

    const code = countryKey(place);
    if (!countries.has(code)) {
      countries.set(code, { value: code, label: countryName(place.country), count: 0, cities: new Map() });
    }
    const country = countries.get(code);
    country.count += counts;

    const key = cityKey(place);
    if (!country.cities.has(key)) country.cities.set(key, { value: key, label: place.city, count: 0 });
    country.cities.get(key).count += counts;
  });

  const byLabel = (a, b) => a.label.localeCompare(b.label);
  const visible = (option) => option.count > 0 || option.value === selected;
  return [...countries.values()]
    .map((country) => ({ ...country, cities: [...country.cities.values()].filter(visible).sort(byLabel) }))
    .filter((country) => visible(country) || country.cities.length > 0)
    .sort(byLabel);
};

// name of the selected place, to show it in a sentence
export const placeLabel = (options, value) => {
  const all = options.flatMap((country) => [country, ...country.cities]);
  return all.find((option) => option.value === value)?.label || "";
};
