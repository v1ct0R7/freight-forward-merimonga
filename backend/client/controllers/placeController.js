import places from "../utils/places.js";

const simplify = (value) =>
  String(value ?? "").toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

// place search for when the main page has no Mapbox token
const searchPlaces = (req, res) => {
  const search = simplify(req.query.q);
  res.json({ results: places.filter((p) => simplify(p.label).includes(search)).slice(0, 8) });
};

export { searchPlaces };
