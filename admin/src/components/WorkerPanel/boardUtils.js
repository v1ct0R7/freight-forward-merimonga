// Pure helpers for the worker board. The board keeps one list of order keys for the
// pending column ("pending") and one for every open container ("container-<id>").
// Orders are always referred to by their key ("order-<id>"), so ids of orders and
// containers can never clash inside dnd-kit.

export const PENDING = "pending";

export const orderKey = (id) => `order-${id}`;
export const containerKey = (id) => `container-${id}`;
export const idFromKey = (key) => Number(String(key).split("-")[1]);
export const listToContainerId = (listKey) => (listKey === PENDING ? null : idFromKey(listKey));

const EPSILON = 0.000001;

// { pending: [orderKey...], "container-3": [orderKey...] } from the server data
export const buildLists = (pending, containers) => {
  const lists = { [PENDING]: pending.map((o) => orderKey(o.id)) };
  containers
    .filter((c) => c.status === "open")
    .forEach((c) => {
      lists[containerKey(c.id)] = c.Orders.map((o) => orderKey(o.id));
    });
  return lists;
};

// orderKey -> order
export const buildOrderMap = (pending, containers) => {
  const map = {};
  pending.forEach((o) => {
    map[orderKey(o.id)] = o;
  });
  containers.forEach((c) => c.Orders.forEach((o) => {
    map[orderKey(o.id)] = o;
  }));
  return map;
};

// list key of an item (an order key) or the list key itself
export const findList = (lists, key) =>
  key in lists ? key : Object.keys(lists).find((listKey) => lists[listKey].includes(key));

// cubic meters and kg of the orders of a list
export const listSpace = (lists, listKey, ordersByKey, ignoreKey = null) =>
  (lists[listKey] || [])
    .filter((key) => key !== ignoreKey && ordersByKey[key])
    .reduce(
      (sum, key) => ({
        volume: sum.volume + ordersByKey[key].volume,
        weight: sum.weight + ordersByKey[key].weight,
      }),
      { volume: 0, weight: 0 },
    );

// why the order cannot go in the list, or null when it fits (pending always fits).
// The limits come from the server, which checks them again when the order is dropped.
export const whyNotFit = (lists, listKey, activeKey, ordersByKey, containersByKey) => {
  if (listKey === PENDING) return null;
  const container = containersByKey[listKey];
  const order = ordersByKey[activeKey];
  if (!container || !order) return "This container is not open";

  const used = listSpace(lists, listKey, ordersByKey, activeKey);
  if (!order.fitsIn.includes(container.type)) return "A piece of this order is too big for this container";
  if (used.weight + order.weight > container.maxWeight + EPSILON) return "This order is too heavy for this container";
  if (used.volume + order.volume > container.usable + EPSILON) return "Not enough space for this order";
  return null;
};

// moves the active order to another list, next to the item it is over
export const moveBetweenLists = (lists, activeKey, toList, overKey, isBelowOver) => {
  const fromList = findList(lists, activeKey);
  if (!fromList || fromList === toList || !(toList in lists)) return lists;

  const target = lists[toList];
  const overIndex = target.indexOf(overKey);

  let index;
  if (overKey in lists || overIndex < 0) index = target.length;
  else index = overIndex + (isBelowOver ? 1 : 0);

  return {
    ...lists,
    [fromList]: lists[fromList].filter((key) => key !== activeKey),
    [toList]: [...target.slice(0, index), activeKey, ...target.slice(index)],
  };
};

// reorders the active order inside its own list
export const reorderInList = (lists, listKey, activeKey, overKey) => {
  const items = lists[listKey];
  const from = items.indexOf(activeKey);
  const to = overKey in lists ? items.length - 1 : items.indexOf(overKey);
  if (from < 0 || to < 0 || from === to) return lists;

  const copy = items.slice();
  copy.splice(to, 0, copy.splice(from, 1)[0]);
  return { ...lists, [listKey]: copy };
};

export const percentOf = (used, capacity) =>
  capacity > 0 ? Math.round((used / capacity) * 1000) / 10 : 0;
