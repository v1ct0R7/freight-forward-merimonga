import ListPage from "../components/ListPage"
import { workers } from "../data/sampleData"

const accountStatus = (worker) => (worker.isActive ? "Aktive" : "E çaktivizuar")

const columns = [
  { key: "name", label: "Emri" },
  { key: "email", label: "Email" },
  { key: "isActive", label: "Llogaria", render: accountStatus, text: accountStatus },
]

const Workers = () => {
  return <ListPage title="Punonjësit" columns={columns} rows={workers} searchLabel="Kërko punonjës" />
}

export default Workers
