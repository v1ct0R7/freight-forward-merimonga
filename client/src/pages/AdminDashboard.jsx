import { Link } from "react-router-dom"
import PageHeader from "../components/PageHeader"
import DeliveryBoard from "../components/DeliveryBoard"
import { Button } from "@/components/shadcn/button"
import { orderStatuses } from "@/lib/orderStatuses"
import { drivers, orders } from "../data/sampleData"

const AdminDashboard = () => {
  const active = orders.filter((order) => order.status === "onRoad" || order.status === "late")
  const waiting = orders.filter((order) => order.status === "waiting")
  const busyDrivers = active.map((order) => order.driver)
  const freeDrivers = drivers.filter((driver) => !busyDrivers.includes(driver.name))

  return (
    <>
      <PageHeader title="Dërgesat sot">
        <Button asChild size="lg" className="h-11 rounded-xl text-base">
          <Link to="/orders">Shiko porositë</Link>
        </Button>
      </PageHeader>

      <dl className="glass-panel mb-6 grid grid-cols-2 sm:grid-cols-4">
        {Object.entries(orderStatuses).map(([status, label]) => (
          <div key={status} className="flex flex-col-reverse px-5 py-4">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-4xl font-extrabold tabular-nums">
              {orders.filter((order) => order.status === status).length}
            </dd>
          </div>
        ))}
      </dl>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <DeliveryBoard orders={active} />

        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-1">
          <section className="glass-panel p-5 sm:p-6">
            <h2 className="text-xl font-bold">Presin shofer</h2>
            <ul className="mt-3 divide-y divide-border">
              {waiting.map((order) => (
                <li key={order.id} className="py-3 last:pb-0">
                  <p className="font-semibold">{order.from} – {order.to}</p>
                  <p className="text-sm text-muted-foreground">#{order.id}, {order.customer}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="glass-panel p-5 sm:p-6">
            <h2 className="text-xl font-bold">Shoferë të lirë</h2>
            <ul className="mt-3 divide-y divide-border">
              {freeDrivers.map((driver) => (
                <li key={driver.id} className="py-3 last:pb-0">
                  <p className="font-semibold">{driver.name}</p>
                  <p className="text-sm text-muted-foreground">{driver.company}, {driver.phone}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  )
}

export default AdminDashboard
