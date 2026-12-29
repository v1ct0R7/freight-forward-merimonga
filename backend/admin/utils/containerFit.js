// What fits in a container. Same rules and numbers as the calculator the customer uses on the main
// page (klienti/src/features/quote: engine/fit.js, config/units.js and config/chargeable.js), so the
// worker and the customer get the same answer. If something changes there, change it here too.

// inside and door of every container type, in cm
const UNITS = {
  "20ft": {
    lengthCm: 589.8, widthCm: 235.2, heightCm: 239.3, doorWidthCm: 234, doorHeightCm: 228,
    volumeM3: 33.2, maxPayloadKg: 28200,
  },
  "40ft": {
    lengthCm: 1203.2, widthCm: 235.2, heightCm: 239.3, doorWidthCm: 234, doorHeightCm: 228,
    volumeM3: 67.7, maxPayloadKg: 26700,
  },
  "40ft HC": {
    lengthCm: 1203.2, widthCm: 235.2, heightCm: 269.8, doorWidthCm: 234, doorHeightCm: 258.5,
    volumeM3: 76.3, maxPayloadKg: 26500,
  },
};

// boxes never fill every corner, so only 85% of the volume counts as usable
const USABLE_RATIO = 0.85;

const EPSILON = 0.000001;

// capacity = the whole container, usable = how much of it can be filled (m³), maxWeight in kg
export const containerLimits = (type) => {
  const { volumeM3, maxPayloadKg } = UNITS[type];
  return {
    capacity: volumeM3,
    usable: Math.round(volumeM3 * USABLE_RATIO * 10000) / 10000,
    maxWeight: maxPayloadKg,
  };
};

// "this side up" is saved on the package lines of the shipment, not on the order
const isThisSideUp = (order) =>
  (order.Shipment?.packages || []).some(
    (line) =>
      line.thisSideUp &&
      line.length === order.length &&
      line.width === order.width &&
      line.height === order.height,
  );

// every way to turn a piece: [along the length, across the width, height]
const orientations = ({ length: l, width: w, height: h }, thisSideUp) =>
  thisSideUp
    ? [[l, w, h], [w, l, h]]
    : [[l, w, h], [l, h, w], [w, l, h], [w, h, l], [h, l, w], [h, w, l]];

// container types where one piece of the order passes the door and fits inside
// (the order needs its Shipment included in the query)
export const fittingTypes = (order) => {
  const ways = orientations(order, isThisSideUp(order));
  return Object.keys(UNITS).filter((type) => {
    const unit = UNITS[type];
    return ways.some(
      ([length, width, height]) =>
        length <= unit.lengthCm &&
        width <= Math.min(unit.widthCm, unit.doorWidthCm) &&
        height <= Math.min(unit.heightCm, unit.doorHeightCm),
    );
  });
};

// m³ and kg of some orders together
export const spaceOf = (orders) => ({
  volume: orders.reduce((sum, o) => sum + o.volume, 0),
  weight: orders.reduce((sum, o) => sum + o.weight, 0),
});

// why these orders cannot be added to a container that already has "used" inside, or null when they fit
export const whyNotFit = (orders, type, used = { volume: 0, weight: 0 }) => {
  const { usable, maxWeight } = containerLimits(type);
  const { volume, weight } = spaceOf(orders);
  if (orders.some((order) => !fittingTypes(order).includes(type))) return "size";
  if (used.weight + weight > maxWeight + EPSILON) return "weight";
  if (used.volume + volume > usable + EPSILON) return "volume";
  return null;
};

// Picks the orders that fill the free space of a container as much as possible, without passing
// the weight limit. Orders that come first in the list win when two choices are equally good.
export const pickOrders = (orders, type, used) => {
  const candidates = orders.filter((order) => !whyNotFit([order], type, used));
  if (candidates.length === 0 || !whyNotFit(candidates, type, used)) return candidates;

  // Knapsack: lightest[v] is the smallest weight that fills exactly v units of space. Every order
  // tries to improve it, and taken remembers where it did (one bit per unit). Order volumes have
  // 4 decimals, so 10000 units per m³ is exact; with many orders liters are enough and faster.
  const { usable, maxWeight } = containerLimits(type);
  const perM3 = candidates.length > 100 ? 1000 : 10000;
  const free = Math.max(0, Math.floor((usable - used.volume) * perM3 + EPSILON));
  const freeWeight = maxWeight - used.weight + EPSILON;
  const sizes = candidates.map((order) => Math.ceil(order.volume * perM3 - EPSILON));
  const lightest = new Float64Array(free + 1).fill(Infinity);
  lightest[0] = 0;

  const taken = candidates.map((order, i) => {
    const size = sizes[i];
    const orderWeight = order.weight;
    const bits = new Uint8Array((free >> 3) + 1);
    for (let v = free; v >= size; v--) {
      const weight = lightest[v - size] + orderWeight;
      if (weight < lightest[v] && weight <= freeWeight) {
        lightest[v] = weight;
        bits[v >> 3] |= 1 << (v & 7);
      }
    }
    return bits;
  });

  // the fullest result, followed back to the orders it is made of
  let v = free;
  while (lightest[v] === Infinity) v--;
  const picked = new Set();
  for (let i = candidates.length - 1; i >= 0; i--) {
    if (taken[i][v >> 3] & (1 << (v & 7))) {
      picked.add(candidates[i]);
      v -= sizes[i];
    }
  }

  // sizes may have been rounded up to whole liters, so a small order can still fit
  const inside = spaceOf([...picked]);
  inside.volume += used.volume;
  inside.weight += used.weight;
  for (const order of candidates) {
    if (!picked.has(order) && !whyNotFit([order], type, inside)) {
      picked.add(order);
      inside.volume += order.volume;
      inside.weight += order.weight;
    }
  }

  return candidates.filter((order) => picked.has(order));
};
