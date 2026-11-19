import { Route, Routes } from "react-router-dom"
import { AdminDashboard, Company, Customers, Drivers, Orders, WorkerPanel, Workers } from "./pages"
import Sidebar from "./components/Sidebar"
import Add from "./components/Company/Add"

export const backendUrl = import.meta.env.VITE_ADMIN_BACKEND_URL

const App = () => {
  return (
    <div className="flex min-h-screen">

      <Sidebar />

      <main className="flex-1 min-w-0 px-[max(5vw,25px)] py-8 text-gray-600 text-base">
        <Routes>
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/worker-dashboard" element={<WorkerPanel />} />
          <Route path="/companies" element={<Company />} />
          <Route path="/drivers" element={<Drivers />} />
          <Route path="/workers" element={<Workers />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/add-companies" element={<Add />} />
        </Routes>
      </main>

    </div>
  )
}

export default App