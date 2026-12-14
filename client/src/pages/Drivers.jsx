import ListPage from "../components/ListPage"
import { drivers } from "../data/sampleData"

const columns = [
  { key: "name", label: "Emri" },
  { key: "company", label: "Kompania" },
  { key: "phone", label: "Telefoni" },
  { key: "email", label: "Email" },
]

const Drivers = () => {
  return <ListPage title="Shoferët" columns={columns} rows={drivers} searchLabel="Kërko shofer" />
}

export default Drivers
