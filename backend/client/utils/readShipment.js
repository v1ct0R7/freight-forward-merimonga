import validator from "validator";
import ApiError from "./apiError.js";
import { text } from "./text.js";
import { contactProblems, stopIfInvalid } from "./check.js";

// same limits as klienti/src/features/shipment/schemas/constants.js
const MAX_LINES = 50;
const MAX_QUANTITY = 9999;
const MAX_CM = 1360;
const MAX_ORDERS = 200;
// an order must fit in the smallest container (20ft), so big lines are split in more orders.
// 28.22 is its usable space, 85% of 33.2 (see backend/admin/utils/containerFit.js)
const MAX_ORDER_M3 = 28.22;

const round = (n, digits = 2) => Math.round(n * 10 ** digits) / 10 ** digits;

const invalid = (field, message) => new ApiError(422, "validation", { [field]: message });

// the form accepts "12.5" and "12,5"
const readNumber = (value, field, max) => {
  const n = Number(String(value ?? "").trim().replace(",", "."));
  if (!(n > 0) || n > max) throw invalid(field, "v.positive");
  return n;
};

// pick up or drop off place on the map
const readPlace = (place, field) => {
  const lat = place?.lat;
  const lng = place?.lng;
  const onMap = Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  if (!onMap || !text(place.label)) throw invalid(field, "v.place");
  return {
    label: text(place.label),
    city: text(place.city) || text(place.label),
    country: text(place.country),
    lat,
    lng,
  };
};

const readParty = (party, field) => {
  const required = { contact: "v.name", phone: "v.phone", street: "v.street", city: "v.city" };
  for (const [key, message] of Object.entries(required)) {
    if (!text(party?.[key])) throw invalid(`${field}.${key}`, message);
  }
  stopIfInvalid(contactProblems(party, `${field}.`));
  const keys = ["kind", "company", "contact", "phone", "email", "street", "city", "postalCode", "country", "taxNumber", "eori"];
  return Object.fromEntries(keys.map((key) => [key, text(party[key])]));
};

// package lines in cm and kg, weight is for one piece
const readPackages = (packages) => {
  const lines = packages?.lines;
  if (!Array.isArray(lines) || lines.length === 0 || lines.length > MAX_LINES) {
    throw invalid("packages.lines", "v.lines_min");
  }
  const cm = packages.dimUnit === "in" ? 2.54 : 1;
  const kg = packages.weightUnit === "lb" ? 0.45359237 : 1;

  return lines.map((line, i) => {
    const field = `packages.lines.${i}`;
    const quantity = Number(line?.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw invalid(`${field}.quantity`, "v.quantity_range");
    }
    const weight = readNumber(line.weight, `${field}.weight`, 1000000) * kg;
    return {
      packaging: text(line.packaging) || "other",
      quantity,
      length: round(readNumber(line.length, `${field}.length`, MAX_CM) * cm),
      width: round(readNumber(line.width, `${field}.width`, MAX_CM) * cm),
      height: round(readNumber(line.height, `${field}.height`, MAX_CM) * cm),
      weight: round(packages.weightMode === "line" ? weight / quantity : weight, 4),
      stackable: line.stackable !== false,
      thisSideUp: line.thisSideUp === true,
    };
  });
};

// checks the form of the main page and returns the shipment and its orders, ready to be saved
const readShipment = (values) => {
  const { route = {}, goods = {}, parties = {} } = values || {};

  if (!["road", "sea", "air", "recommend"].includes(route.mode)) throw invalid("route.mode", "v.mode");
  if (!validator.isDate(String(route.readyDate ?? ""), { format: "YYYY-MM-DD", strictMode: true })) {
    throw invalid("route.readyDate", "v.date");
  }
  const description = text(goods.description, 500);
  if (!description) throw invalid("goods.description", "v.description");

  const packages = readPackages(values.packages);

  const orders = packages.flatMap((line) => {
    const pieceM3 = (line.length * line.width * line.height) / 1000000;
    const perOrder = Math.max(1, Math.floor(MAX_ORDER_M3 / pieceM3));
    const count = Math.ceil(line.quantity / perOrder);
    if (count > MAX_ORDERS) throw invalid("packages.lines", "v.quantity_range");

    return Array.from({ length: count }, (_, i) => {
      const quantity = Math.min(perOrder, line.quantity - i * perOrder);
      return {
        description: description.slice(0, 255),
        quantity,
        length: line.length,
        width: line.width,
        height: line.height,
        weight: round(line.weight * quantity),
      };
    });
  });
  if (orders.length > MAX_ORDERS) throw invalid("packages.lines", "v.quantity_range");

  return {
    shipment: {
      mode: route.mode,
      service: route.mode === "recommend" ? null : text(route.service),
      readyDate: route.readyDate,
      origin: readPlace(route.origin, "route.origin"),
      destination: readPlace(route.destination, "route.destination"),
      sender: readParty(parties.sender, "parties.sender"),
      receiver: readParty(parties.receiver, "parties.receiver"),
      packages,
      details: {
        originScope: route.originScope,
        destinationScope: route.destinationScope,
        incoterm: route.incoterm,
        incotermPlace: route.incotermPlace,
        goods,
        notify: parties.notifyEnabled ? parties.notify : null,
      },
    },
    orders,
  };
};

export default readShipment;
