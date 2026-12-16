import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight, Trash2 } from "lucide-react";
import StatusBadge from "../common/StatusBadge";
import { containerName, formatDate, formatNumber, formatSize } from "../common/format";
import { iconBtn, tableWrap, tdClass, thClass } from "../common/ui";

// customers table, click a customer with orders to see the orders they have done
const List = ({ customers, onDelete }) => {
  const [expanded, setExpanded] = useState(null);

  const toggle = (id) => setExpanded((current) => (current === id ? null : id));

  return (
    <div className={tableWrap}>
      <table className="w-full text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className={`${thClass} w-10`}></th>
            <th className={thClass}>Name</th>
            <th className={thClass}>Email</th>
            <th className={thClass}>Phone</th>
            <th className={thClass}>Address</th>
            <th className={thClass}>Registered</th>
            <th className={thClass}>Orders</th>
            <th className={`${thClass} text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {customers.length === 0 && (
            <tr>
              <td colSpan={8} className="px-4 py-10 text-center text-gray-500">
                No customers yet
              </td>
            </tr>
          )}

          {customers.map((customer) => {
            const hasOrders = customer.Orders.length > 0;
            const isOpen = expanded === customer.id;
            return (
              <Fragment key={customer.id}>
                <tr
                  onClick={hasOrders ? () => toggle(customer.id) : undefined}
                  className={hasOrders ? "cursor-pointer hover:bg-gray-50" : ""}
                >
                  <td className={tdClass}>
                    {hasOrders && (
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-label={isOpen ? "Hide orders" : "Show orders"}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggle(customer.id);
                        }}
                        className={iconBtn}
                      >
                        {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                      </button>
                    )}
                  </td>
                  <td className={`${tdClass} font-medium text-black`}>{customer.name}</td>
                  <td className={tdClass}>{customer.email}</td>
                  <td className={tdClass}>{customer.phone || "—"}</td>
                  <td className={tdClass}>{customer.address || "—"}</td>
                  <td className={tdClass}>{formatDate(customer.createdAt)}</td>
                  <td className={tdClass}>{customer.Orders.length}</td>
                  <td className={`${tdClass} text-right`} onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      className={`${iconBtn} hover:text-red-600`}
                      onClick={() => onDelete(customer)}
                      aria-label="Delete customer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>

                {isOpen && (
                  <tr className="bg-gray-50">
                    <td></td>
                    <td colSpan={7} className="px-4 py-4">
                      <table className="w-full overflow-hidden rounded border border-gray-200 bg-white text-sm">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className={thClass}>Order</th>
                            <th className={thClass}>Description</th>
                            <th className={thClass}>Size</th>
                            <th className={thClass}>Weight</th>
                            <th className={thClass}>Volume</th>
                            <th className={thClass}>Status</th>
                            <th className={thClass}>Container</th>
                            <th className={thClass}>Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {customer.Orders.map((order) => (
                            <tr key={order.id}>
                              <td className={`${tdClass} font-medium text-black`}>#{order.id}</td>
                              <td className={tdClass}>{order.description || "—"}</td>
                              <td className={`${tdClass} whitespace-nowrap`}>{formatSize(order)}</td>
                              <td className={`${tdClass} whitespace-nowrap`}>{formatNumber(order.weight)} kg</td>
                              <td className={`${tdClass} whitespace-nowrap`}>{formatNumber(order.volume, 4)} m³</td>
                              <td className={tdClass}>
                                <StatusBadge status={order.status} />
                              </td>
                              <td className={tdClass}>{order.Container ? containerName(order.Container) : "—"}</td>
                              <td className={`${tdClass} whitespace-nowrap`}>{formatDate(order.createdAt)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default List;
