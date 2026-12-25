import { Pencil, Trash2 } from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import { containerName, formatDate, formatNumber, formatSize } from "../common/format";
import { iconBtn, tableWrap, tdClass, thClass } from "../common/ui";

// where the driver picks up or drops off the order
const Stop = ({ label, place, party }) => (
  <p className="whitespace-nowrap">
    <span className="text-gray-500">{label}: </span>
    {[party.street, party.city || place.city, party.country || place.country].filter(Boolean).join(", ")}
    <span className="block text-xs text-gray-500">{[party.contact, party.phone].filter(Boolean).join(" · ")}</span>
  </p>
);

const List = ({ orders, onEdit, onDelete }) => (
  <div className={tableWrap}>
    <table className="w-full text-sm">
      <thead className="bg-gray-50">
        <tr>
          <th className={thClass}>Order</th>
          <th className={thClass}>Customer</th>
          <th className={thClass}>Description</th>
          <th className={thClass}>Pick up / Drop off</th>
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
            <td colSpan={11} className="px-4 py-10 text-center text-gray-500">
              No orders yet
            </td>
          </tr>
        )}

        {orders.map((order) => (
          <tr key={order.id} className="hover:bg-gray-50">
            <td className={`${tdClass} font-medium text-black`}>
              #{order.id}
              {order.Shipment && <span className="block text-xs font-normal text-gray-500">{order.Shipment.number}</span>}
            </td>
            <td className={tdClass}>{order.User ? order.User.name : <span className="text-gray-400">Deleted customer</span>}</td>
            <td className={tdClass}>{order.description || "—"}</td>
            <td className={tdClass}>
              {order.Shipment ? (
                <div className="space-y-1">
                  <Stop label="From" place={order.Shipment.origin} party={order.Shipment.sender} />
                  <Stop label="To" place={order.Shipment.destination} party={order.Shipment.receiver} />
                </div>
              ) : (
                "—"
              )}
            </td>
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
