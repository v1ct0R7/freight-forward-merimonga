import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import SortableOrder from "./SortableOrder";
import { PENDING } from "./boardUtils";

// the pending orders, a drop zone where orders can be returned from a container
const PendingList = ({ keys, ordersByKey, isOver }) => {
  const { setNodeRef } = useDroppable({ id: PENDING });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-32 space-y-2 rounded-md ${isOver ? "bg-gray-200/60 outline-dashed outline-2 outline-gray-400" : ""}`}
    >
      <SortableContext items={keys} strategy={verticalListSortingStrategy}>
        {keys.map((key) => (
          <SortableOrder key={key} order={ordersByKey[key]} />
        ))}
      </SortableContext>

      {keys.length === 0 && (
        <p className="py-8 text-center text-sm text-gray-400">No pending orders</p>
      )}
    </div>
  );
};

export default PendingList;
