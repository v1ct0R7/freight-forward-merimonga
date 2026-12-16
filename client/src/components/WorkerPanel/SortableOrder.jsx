import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import OrderCard from "./OrderCard";
import { orderKey } from "./boardUtils";

// an order card that can be dragged and sorted
const SortableOrder = ({ order, onRemove }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: orderKey(order.id),
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="cursor-grab outline-none focus-visible:ring-2 focus-visible:ring-black active:cursor-grabbing"
    >
      <OrderCard order={order} onRemove={onRemove} />
    </div>
  );
};

export default SortableOrder;
