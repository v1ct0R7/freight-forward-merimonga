import { Badge } from "@/components/shadcn/badge"
import { orderStatuses } from "@/lib/orderStatuses"

const styles = {
  onRoad: "bg-dark-blue text-white",
  late: "bg-danger text-white",
  waiting: "bg-[#ffe3d6] text-[#8a2f08]",
  done: "bg-success text-white",
}

const OrderStatus = ({ status }) => {
  return <Badge className={styles[status]}>{orderStatuses[status]}</Badge>
}

export default OrderStatus
