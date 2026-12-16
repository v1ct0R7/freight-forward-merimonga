import { Pencil, Trash2 } from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import { containerName, formatDate, formatNumber, formatSize } from "../common/format";
import { iconBtn, tableWrap, tdClass, thClass } from "../common/ui";

const List = ({ orders, onEdit, onDelete }) => (
  <div className={tableWrap}>
    <table className="w-full text-sm">
      <thead className="bg-gray-50">
        <tr>
          <th className={thClass}>Order</th>
          <th className={thClass}>Customer</th>
          <th className={thClass}>Description</th>
          <th className={thClass}>Size</th>
          <th className={thClass}>Weight</th>
          <th className={thClass}>Volume</th>
          <th className={thClass}>Status</th>
          <th className={thClass}>Container</th>
          <th className={thClass}>Date</th>
          <th className={`${thClass} text-right`}>Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200">
        {orders.length === 0 && (
          <tr>
            <td colSpan={10} className="px-4 py-10 text-center text-gray-500">
              No orders yet
            </td>
          </tr>
        )}

        {orders.map((order) => (
          <tr key={order.id} className="hover:bg-gray-50">
            <td className={`${tdClass} font-medium text-black`}>#{order.id}</td>
            <td className={tdClass}>{order.User ? order.User.name : <span className="text-gray-400">Deleted customer</span>}</td>
            <td className={tdClass}>{order.description || "—"}</td>
            <td className={`${tdClass} whitespace-nowrap`}>{formatSize(order)}</td>
            <td className={`${tdClass} whitespace-nowrap`}>{formatNumber(order.weight)} kg</td>
            <td className={`${tdClass} whitespace-nowrap`}>{formatNumber(order.volume, 4)} m³</td>
            <td className={tdClass}>
              <StatusBadge status={order.status} />
            </td>
            <td className={tdClass}>{order.Container ? containerName(order.Container) : "—"}</td>
            <td className={`${tdClass} whitespace-nowrap`}>{formatDate(order.createdAt)}</td>
            <td className={`${tdClass} whitespace-nowrap text-right`}>
              <button type="button" className={iconBtn} onClick={() => onEdit(order)} aria-label="Edit order">
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                className={`${iconBtn} hover:text-red-600`}
                onClick={() => onDelete(order)}
                aria-label="Delete order"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default List;
