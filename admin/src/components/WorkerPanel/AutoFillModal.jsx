import { useState } from "react";
import { call } from "../../api";
import Modal from "../common/Modal";
import { matchesRoute, routeLabel, routesOf } from "./routeUtils";
import { containerName, formatNumber } from "../common/format";
import { btnPrimary, btnSecondary } from "../common/ui";

const sum = (orders, key) => orders.reduce((total, order) => total + order[key], 0);

// why the filtered orders cannot go in this container, or null
const problemWith = (container, orders, filter) => {
  // orders of different routes do not travel together (orders added by hand have no route)
  if (container.Orders.some((order) => routeLabel(order) && !matchesRoute(order, filter))) {
    return "Has orders of another route";
  }
  const someFit = orders.some(
    (order) =>
      order.fitsIn.includes(container.type) &&
      container.used + order.volume <= container.usable &&
      container.usedWeight + order.weight <= container.maxWeight,
  );
  return someFit ? null : "No space for these orders";
};

// pick the open container that gets the filtered orders. The server chooses the orders that fill
// it best, the others stay in pending
const AutoFillModal = ({ token, title, orders, filter, containers, onClose, onSaved }) => {
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const onSubmit = async () => {
    setSaving(true);
    setError("");
    const data = await call("/container/auto-fill", token, {
      id: selected,
      orderIds: orders.map((order) => order.id),
    });
    setSaving(false);

    if (data.success) onSaved(data.message);
    else setError(data.message);
  };

  return (
    <Modal title="Auto-fill a container" onClose={onClose}>
      <div className="mb-4 rounded bg-gray-50 px-3 py-2.5 text-sm">
        <p className="font-medium text-black">{title}</p>
        <p className="text-gray-500">
          {orders.length} {orders.length === 1 ? "order" : "orders"} · {formatNumber(sum(orders, "volume"))} m³ ·{" "}
          {formatNumber(sum(orders, "weight"))} kg
        </p>
      </div>

      <div role="radiogroup" aria-label="Container" className="mb-4 max-h-72 space-y-2 overflow-y-auto">
        {containers.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-500">No open containers. Create one first.</p>
        )}

        {containers.map((container) => {
          const active = selected === container.id;
          const problem = problemWith(container, orders, filter);
          const routes = routesOf(container.Orders);
          const free = Math.max(0, container.usable - container.used);
          return (
            <button
              key={container.id}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={Boolean(problem)}
              onClick={() => setSelected(container.id)}
              className={`w-full rounded border px-3 py-2.5 text-left text-sm disabled:cursor-not-allowed disabled:bg-gray-50 disabled:opacity-60 ${
                active ? "border-black bg-black text-white" : "border-gray-300 enabled:hover:bg-gray-50"
              }`}
            >
              <span className="flex items-center justify-between gap-3">
                <span className="truncate font-medium">{containerName(container)}</span>
                <span className="shrink-0 font-medium">{container.percent}%</span>
              </span>
              <span className={`block text-xs ${active ? "text-gray-300" : "text-gray-500"}`}>
                {container.type} · {formatNumber(free)} m³ free
                {routes.length > 0 && ` · ${routes.join(", ")}`}
              </span>
              {problem && <span className="block text-xs text-gray-700">{problem}</span>}
            </button>
          );
        })}
      </div>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className={btnSecondary}>
          Cancel
        </button>
        <button type="button" onClick={onSubmit} disabled={saving || selected === null} className={btnPrimary}>
          {saving ? "Filling..." : "Auto-fill"}
        </button>
      </div>
    </Modal>
  );
};

export default AutoFillModal;
