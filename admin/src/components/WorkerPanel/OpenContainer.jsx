import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Pencil, Trash2 } from "lucide-react";
import SortableOrder from "./SortableOrder";
import { percentOf } from "./boardUtils";
import { containerName, formatNumber } from "../common/format";
import { btnPrimary, iconBtn } from "../common/ui";

// a container that is still being filled: drop orders in it, see how full it is
const OpenContainer = ({
  container,
  listKey,
  keys,
  ordersByKey,
  used,
  isOver,
  blocked,
  onEdit,
  onDelete,
  onAssign,
  onRemoveOrder,
}) => {
  const { setNodeRef } = useDroppable({ id: listKey });
  const percent = percentOf(used, container.capacity);

  let border = "border-gray-200";
  if (blocked) border = "border-red-600 ring-1 ring-red-600";
  else if (isOver) border = "border-black ring-1 ring-black";

  return (
    <div ref={setNodeRef} className={`rounded-lg border bg-white p-4 ${border}`}>
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold text-black">{containerName(container)}</p>
          <p className="text-xs text-gray-500">
            {container.type} · {formatNumber(container.capacity)} m³
          </p>
        </div>
        <div className="flex shrink-0">
          <button type="button" className={iconBtn} onClick={() => onEdit(container)} aria-label="Edit container">
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            className={`${iconBtn} hover:text-red-600`}
            onClick={() => onDelete(container)}
            aria-label="Delete container"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mb-4">
        <div className="mb-1 flex items-baseline justify-between text-sm">
          <span className="text-lg font-semibold text-black">{percent}%</span>
          <span className="text-xs text-gray-500">
            {formatNumber(used)} / {formatNumber(container.capacity)} m³
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
          <div className="h-full rounded-full bg-black transition-all" style={{ width: `${Math.min(percent, 100)}%` }} />
        </div>
        {blocked && <p className="mt-1 text-xs text-red-600">Not enough space for this order</p>}
      </div>

      <div className={`min-h-16 space-y-2 rounded-md ${keys.length === 0 ? "border border-dashed border-gray-300" : ""}`}>
        <SortableContext items={keys} strategy={verticalListSortingStrategy}>
          {keys.map((key) => (
            <SortableOrder key={key} order={ordersByKey[key]} onRemove={() => onRemoveOrder(ordersByKey[key])} />
          ))}
        </SortableContext>

        {keys.length === 0 && <p className="py-5 text-center text-sm text-gray-400">Drop orders here</p>}
      </div>

      <button
        type="button"
        onClick={() => onAssign(container)}
        disabled={keys.length === 0}
        className={`${btnPrimary} mt-4 w-full`}
      >
        Assign container
      </button>
    </div>
  );
};

export default OpenContainer;
