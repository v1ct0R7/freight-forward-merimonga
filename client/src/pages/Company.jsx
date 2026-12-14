import { Link } from "react-router-dom"
import ListPage from "../components/ListPage"
import { Button } from "@/components/shadcn/button"
import { companies } from "../data/sampleData"

const columns = [
  { key: "name", label: "Emri" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Telefoni" },
  { key: "address", label: "Adresa" },
]

const Company = () => {
  return (
    <ListPage
      title="Kompanitë"
      columns={columns}
      rows={companies}
      searchLabel="Kërko kompani"
      action={
        <Button asChild size="lg" className="h-11 rounded-xl text-base">
          <Link to="/add-companies">Shto kompani</Link>
        </Button>
      }
    />
  )
}

export default Company
