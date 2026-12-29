import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Pencil, Trash2 } from "lucide-react";
import SortableOrder from "./SortableOrder";
import ContainerTitle from "./ContainerTitle";
import FillBar from "./FillBar";
import { percentOf } from "./boardUtils";
import { routesOf } from "./routeUtils";
import { formatNumber } from "../common/format";
import { btnPrimary, iconBtn } from "../common/ui";

// a container that is still being filled: drop orders in it, see how full it is.
// Orders can also be dropped on it while it is minimized
const OpenContainer = ({
  container,
  listKey,
  keys,
  ordersByKey,
  space,
  isOver,
  blocked,
  minimized,
  onToggle,
  onEdit,
  onDelete,
  onAssign,
  onRemoveOrder,
}) => {
  const { setNodeRef } = useDroppable({ id: listKey });
  const percent = percentOf(space.volume, container.usable);
  const routes = routesOf(keys.map((key) => ordersByKey[key]));

  let border = "border-gray-200";
  if (blocked) border = "border-red-600 ring-1 ring-red-600";
  else if (isOver) border = "border-black ring-1 ring-black";

  const title = <ContainerTitle container={container} percent={percent} minimized={minimized} onToggle={onToggle} />;
  const problem = blocked && <p className="mt-1 text-xs text-red-600">{blocked}</p>;

  if (minimized) {
    return (
      <div ref={setNodeRef} className={`rounded-lg border bg-white px-4 py-3 ${border}`}>
        {title}
        {problem}
      </div>
    );
  }

  return (
    <div ref={setNodeRef} className={`rounded-lg border bg-white p-4 ${border}`}>
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          {title}
          <p className="text-xs text-gray-500">
            {container.type} · {formatNumber(container.usable)} of {formatNumber(container.capacity)} m³ usable
          </p>
          {routes.map((route) => (
            <p key={route} className="truncate text-xs text-gray-700">
              {route}
            </p>
          ))}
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
        <FillBar percent={percent} volume={space.volume} weight={space.weight} container={container} />
        {problem}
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
