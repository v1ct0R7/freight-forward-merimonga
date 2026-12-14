import ListPage from "../components/ListPage"
import { customers } from "../data/sampleData"

const columns = [
  { key: "name", label: "Emri" },
  { key: "email", label: "Email" },
]

const Customers = () => {
  return <ListPage title="Klientët" columns={columns} rows={customers} searchLabel="Kërko klient" />
}

export default Customers
