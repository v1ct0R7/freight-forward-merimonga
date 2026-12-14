import PageHeader from "../components/PageHeader"
import DeliveryBoard from "../components/DeliveryBoard"
import { orders } from "../data/sampleData"

const WorkerPanel = () => {
  return (
    <>
      <PageHeader title="Puna ime" />
      <DeliveryBoard orders={orders.filter((order) => order.status === "onRoad" || order.status === "late")} />
    </>
  )
}

export default WorkerPanel
