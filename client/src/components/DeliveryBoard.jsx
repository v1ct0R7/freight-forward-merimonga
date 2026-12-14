import { ArrowRight, Truck } from "lucide-react"
import OrderStatus from "./OrderStatus"

// deliveries on the road; the small road fills up as the truck gets closer
const DeliveryBoard = ({ orders }) => {
  return (
    <section className="glass-panel p-5 sm:p-7">
      <h2 className="text-xl font-bold">Në rrugë tani</h2>

      <ul className="mt-2 divide-y divide-border">
        {orders.map((order) => (
          <li key={order.id} className="py-5 last:pb-1">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <p className="flex items-center gap-2 text-lg font-bold">
                {order.from}
                <ArrowRight className="size-4 text-primary-dark" aria-label="drejt" />
                {order.to}
              </p>
              <OrderStatus status={order.status} />
            </div>

            <div
              className="mini-road my-5"
              role="img"
              aria-label={`${order.progress}% e rrugës është bërë`}
            >
              <div className="mini-road-done" style={{ width: `${order.progress}%` }} />
              <span
                className="absolute top-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-3 border-white bg-primary-dark text-white shadow-md"
                style={{ left: `${order.progress}%` }}
              >
                <Truck className="size-4.5" aria-hidden="true" />
              </span>
            </div>

            <p className="flex flex-wrap justify-between gap-x-4 text-sm text-muted-foreground">
              <span>#{order.id}, {order.driver}</span>
              <span>Mbërrin rreth orës <strong className="text-foreground tabular-nums">{order.eta}</strong></span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default DeliveryBoard
