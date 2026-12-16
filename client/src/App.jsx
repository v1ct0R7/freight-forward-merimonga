import { useEffect, useState } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { LogOut } from "lucide-react";
import { AdminDashboard, Company, Customers, Drivers, Login, Orders, WorkerPanel, Workers } from "./pages";
import Sidebar from "./components/Sidebar";
import { btnSecondary } from "./components/common/ui";

// keeps a token (and optional name) in state and in localStorage
const useStoredValue = (key) => {
  const [value, setValue] = useState(localStorage.getItem(key) || "");

  useEffect(() => {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  }, [key, value]);

  return [value, setValue];
};

// layout of the main admin: top bar + sidebar + page
const AdminLayout = ({ token, onLogout }) => {
  if (!token) return <Navigate to="/login" replace />;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-gray-200 px-6 py-3">
        <span className="text-lg font-semibold tracking-tight text-black">Freight Forward</span>
        <button type="button" onClick={onLogout} className={btnSecondary}>
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </header>

      <div className="flex flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1 p-6 text-base text-gray-700 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

const App = () => {
  const [adminToken, setAdminToken] = useStoredValue("adminToken");
  const [workerToken, setWorkerToken] = useStoredValue("workerToken");
  const [workerName, setWorkerName] = useStoredValue("workerName");

  // the backend answered "Not authorized": the token expired, log that user out
  useEffect(() => {
    const onExpired = (e) => {
      setAdminToken((t) => (t === e.detail ? "" : t));
      setWorkerToken((t) => (t === e.detail ? "" : t));
    };
    window.addEventListener("auth-expired", onExpired);
    return () => window.removeEventListener("auth-expired", onExpired);
  }, [setAdminToken, setWorkerToken]);

  const home = adminToken ? "/admin-dashboard" : workerToken ? "/worker-dashboard" : "/login";

  const workerLogin = (token, name) => {
    setWorkerToken(token);
    setWorkerName(name);
  };

  const workerLogout = () => {
    setWorkerToken("");
    setWorkerName("");
  };

  return (
    <Routes>
      <Route
        path="/login"
        element={
          adminToken || workerToken ? (
            <Navigate to={home} replace />
          ) : (
            <Login onAdminLogin={setAdminToken} onWorkerLogin={workerLogin} />
          )
        }
      />

      <Route
        path="/worker-dashboard"
        element={
          workerToken ? (
            <WorkerPanel token={workerToken} workerName={workerName} onLogout={workerLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      <Route element={<AdminLayout token={adminToken} onLogout={() => setAdminToken("")} />}>
        <Route path="/admin-dashboard" element={<AdminDashboard token={adminToken} />} />
        <Route path="/companies" element={<Company token={adminToken} />} />
        <Route path="/drivers" element={<Drivers token={adminToken} />} />
        <Route path="/workers" element={<Workers token={adminToken} />} />
        <Route path="/orders" element={<Orders token={adminToken} />} />
        <Route path="/customers" element={<Customers token={adminToken} />} />
      </Route>

      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  );
};

export default App;
