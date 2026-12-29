import { GripVertical, X } from "lucide-react";
import { routeLabel } from "./routeUtils";
import { formatNumber, formatSize } from "../common/format";

// stops the click on the remove button from starting a drag
const stop = (e) => e.stopPropagation();

// how one order looks (inside the pending column, a container or while dragging)
const OrderCard = ({ order, onRemove, draggable = true, overlay = false }) => (
  <div
    className={`flex items-start gap-2 rounded-md border bg-white p-3 text-sm ${
      overlay ? "border-black shadow-xl" : "border-gray-200"
    }`}
  >
    {draggable && <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />}

    <div className="min-w-0 flex-1">
      <div className="flex items-start justify-between gap-2">
        <p className="truncate font-medium text-black">
          #{order.id}
          <span className="font-normal text-gray-500"> · {order.User ? order.User.name : "Deleted customer"}</span>
        </p>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            onPointerDown={stop}
            onMouseDown={stop}
            onTouchStart={stop}
            onKeyDown={stop}
            className="-mr-1 -mt-1 shrink-0 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-black"
            aria-label={`Remove order ${order.id}`}
            title="Remove from container"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {routeLabel(order) && <p className="truncate text-black">{routeLabel(order)}</p>}
      {order.description && <p className="truncate text-gray-600">{order.description}</p>}

      <p className="mt-1 text-xs text-gray-500">
        {formatNumber(order.volume)} m³ · {formatNumber(order.weight)} kg · {formatSize(order)}
      </p>
    </div>
  </div>
);

export default OrderCard;
