import { NavLink } from "react-router-dom";
import { Building2, Truck, Users, Package, Headset, LayoutDashboard } from "lucide-react";

const links = [
  { to: "/admin-dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { to: "/companies", label: "Companies", Icon: Building2 },
  { to: "/drivers", label: "Drivers", Icon: Truck },
  { to: "/workers", label: "Workers", Icon: Headset },
  { to: "/orders", label: "Orders", Icon: Package },
  { to: "/customers", label: "Customers", Icon: Users },
];

const Sidebar = () => {
  return (
    <aside className="w-16 shrink-0 border-r border-gray-200 md:w-60">
      <nav className="flex flex-col gap-2 py-6 pl-3 text-[15px] md:pl-6">
        {links.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={label}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-l border border-r-0 px-3 py-2 ${
                isActive
                  ? "border-black bg-black text-white"
                  : "border-gray-300 text-gray-700 hover:bg-gray-100"
              }`
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            <p className="hidden md:block">{label}</p>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
