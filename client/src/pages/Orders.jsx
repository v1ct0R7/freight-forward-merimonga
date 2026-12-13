import ListPage from "../components/ListPage"
import OrderStatus from "../components/OrderStatus"
import { orderStatuses } from "@/lib/orderStatuses"
import { orders } from "../data/sampleData"

const columns = [
  { key: "id", label: "Nr.", render: (order) => `#${order.id}` },
  { key: "customer", label: "Klienti" },
  { key: "route", label: "Rruga", render: (order) => `${order.from} – ${order.to}`, text: (order) => `${order.from} ${order.to}` },
  { key: "driver", label: "Shoferi", render: (order) => order.driver ?? "Pa shofer" },
  { key: "status", label: "Gjendja", render: (order) => <OrderStatus status={order.status} />, text: (order) => orderStatuses[order.status] },
]

const Orders = () => {
  return <ListPage title="Porositë" columns={columns} rows={orders} searchLabel="Kërko porosi" />
}

export default Orders
