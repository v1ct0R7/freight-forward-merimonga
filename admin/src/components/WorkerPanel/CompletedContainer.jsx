import { RotateCcw, UserCheck } from "lucide-react";
import OrderCard from "./OrderCard";
import { containerName, formatDate, formatNumber } from "../common/format";
import { btnSecondary } from "../common/ui";

const assignedTo = (container) => {
  if (container.Company) return `Company: ${container.Company.name}`;
  if (container.Driver) {
    const company = container.Driver.Company ? ` (${container.Driver.Company.name})` : "";
    return `Driver: ${container.Driver.name}${company}`;
  }
  return "Not assigned";
};

// a completed (assigned) container. Orders put in by mistake can still be removed,
// the container can be reassigned or reopened.
const CompletedContainer = ({ container, onReassign, onReopen, onRemoveOrder }) => (
  <div className="rounded-lg border border-gray-200 bg-white p-4">
    <div className="mb-3">
      <p className="truncate font-semibold text-black">{containerName(container)}</p>
      <p className="text-xs text-gray-500">
        {container.type} · {formatNumber(container.capacity)} m³ · completed {formatDate(container.completedAt)}
      </p>
    </div>

    <p className="mb-3 rounded bg-black px-3 py-2 text-sm font-medium text-white">{assignedTo(container)}</p>

    <div className="mb-4">
      <div className="mb-1 flex items-baseline justify-between text-sm">
        <span className="text-lg font-semibold text-black">{container.percent}%</span>
        <span className="text-xs text-gray-500">
          {formatNumber(container.used)} / {formatNumber(container.capacity)} m³
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
        <div className="h-full rounded-full bg-black" style={{ width: `${Math.min(container.percent, 100)}%` }} />
      </div>
    </div>

    <div className="space-y-2">
      {container.Orders.map((order) => (
        <OrderCard key={order.id} order={order} draggable={false} onRemove={() => onRemoveOrder(order)} />
      ))}
      {container.Orders.length === 0 && <p className="py-3 text-center text-sm text-gray-400">No orders left</p>}
    </div>

    <div className="mt-4 flex gap-2">
      <button
        type="button"
        onClick={() => onReassign(container)}
        disabled={container.Orders.length === 0}
        className={`${btnSecondary} flex-1`}
      >
        <UserCheck className="h-4 w-4" />
        Reassign
      </button>
      <button type="button" onClick={() => onReopen(container)} className={`${btnSecondary} flex-1`}>
        <RotateCcw className="h-4 w-4" />
        Reopen
      </button>
    </div>
  </div>
);

export default CompletedContainer;
