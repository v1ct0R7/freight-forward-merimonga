import { useState } from "react"
import { Search } from "lucide-react"
import PageHeader from "./PageHeader"
import { Input } from "@/components/shadcn/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/shadcn/table"

// columns: [{ key, label, render?, text? }]
//   render = what the cell shows, text = what search looks at (both default to row[key])
const ListPage = ({ title, columns, rows, searchLabel, action }) => {
  const [search, setSearch] = useState("")

  const term = search.trim().toLowerCase()
  const visibleRows = rows.filter((row) =>
    columns.some(({ key, text }) => String((text ? text(row) : row[key]) ?? "").toLowerCase().includes(term))
  )

  return (
    <>
      <PageHeader title={title}>{action}</PageHeader>

      <section className="glass-panel p-4 sm:p-6">
        <div className="relative mb-4 max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            aria-label={searchLabel}
            placeholder={searchLabel}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 rounded-xl bg-white/80 pl-10"
          />
        </div>

        {visibleRows.length > 0 ? (
          <Table className="text-base">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                {columns.map(({ key, label }) => (
                  <TableHead key={key} className="px-3 font-bold">{label}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleRows.map((row) => (
                <TableRow key={row.id}>
                  {columns.map(({ key, render }, index) => (
                    <TableCell key={key} className={`px-3 py-3.5 ${index === 0 ? "font-semibold" : ""}`}>
                      {render ? render(row) : row[key]}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <p className="py-10 text-center text-muted-foreground">
            {term ? `Nuk u gjet asgjë për “${search.trim()}”.` : "Lista është ende bosh."}
          </p>
        )}
      </section>
    </>
  )
}

export default ListPage
