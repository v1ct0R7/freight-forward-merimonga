import { Navigate, Outlet, Route, Routes } from "react-router-dom"
import { AdminDashboard, Company, Customers, Drivers, Login, Orders, WorkerPanel, Workers } from "./pages"
import PanelLayout from "./components/PanelLayout"
import Add from "./components/Company/Add"

const WorkerOnly = () => {
  return localStorage.getItem("workerToken") ? <Outlet /> : <Navigate to="/" replace />
}

const App = () => {
  return (
    <Routes>

      <Route path="/" element={<Login />} />

      <Route element={<PanelLayout />}>

        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/companies" element={<Company />} />
        <Route path="/drivers" element={<Drivers />} />
        <Route path="/workers" element={<Workers />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/add-companies" element={<Add />} />

        <Route element={<WorkerOnly />}>
          <Route path="/worker-dashboard" element={<WorkerPanel />} />
        </Route>

      </Route>

    </Routes>
  )
}

export default App
