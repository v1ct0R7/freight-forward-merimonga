import { NavLink, useNavigate } from 'react-router-dom'
import { Building2, Truck, Users, Package, Headset, LayoutDashboard, ClipboardList, LogOut } from "lucide-react"
import Logo from "../assets/logo.png"

const links = [
  { to: "/admin-dashboard", label: "Paneli", icon: LayoutDashboard },
  { to: "/orders", label: "Porositë", icon: Package },
  { to: "/companies", label: "Kompanitë", icon: Building2 },
  { to: "/drivers", label: "Shoferët", icon: Truck },
  { to: "/workers", label: "Punonjësit", icon: Headset },
  { to: "/customers", label: "Klientët", icon: Users },
]

const linkStyle = "flex min-h-11 items-center gap-3 rounded-xl px-3.5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-white"

// onNavigate closes the menu on phones
const Sidebar = ({ onNavigate }) => {
  const navigate = useNavigate()
  const isWorker = Boolean(localStorage.getItem("workerToken"))

  const items = isWorker
    ? [...links, { to: "/worker-dashboard", label: "Puna ime", icon: ClipboardList }]
    : links

  const logout = () => {
    localStorage.removeItem("workerToken")
    navigate("/", { replace: true })
  }

  return (
    <div className="flex h-full flex-col gap-6 p-4">

      <div className="rounded-2xl bg-white px-3 py-2">
        <img src={Logo} alt="Dërgesa" className="mx-auto h-24" />
      </div>

      <nav aria-label="Menuja kryesore" className="flex flex-col gap-1">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `${linkStyle} ${isActive ? "bg-white text-dark-blue" : "text-white hover:bg-white/15"}`
            }
          >
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      {isWorker && (
        <button type="button" onClick={logout} className={`${linkStyle} mt-auto text-white hover:bg-white/15`}>
          <LogOut className="size-5" aria-hidden="true" />
          Dil
        </button>
      )}

    </div>
  )
}

export default Sidebar
