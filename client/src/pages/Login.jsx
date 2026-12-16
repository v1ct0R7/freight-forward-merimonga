import { useState } from "react";
import { call } from "../api";
import Field from "../components/common/Field";
import { btnPrimary } from "../components/common/ui";

// one login page for the main admin and for the workers
const Login = ({ onAdminLogin, onWorkerLogin }) => {
  const [role, setRole] = useState("admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const data = await call(role === "admin" ? "/admin/login" : "/worker/login", "", { email, password });
    setLoading(false);

    if (!data.success) {
      setError(data.message);
      return;
    }

    if (role === "admin") onAdminLogin(data.token);
    else onWorkerLogin(data.token, data.worker.name);
  };

  const tab = (value, label) => (
    <button
      type="button"
      onClick={() => {
        setRole(value);
        setError("");
      }}
      className={`flex-1 rounded py-2 text-sm font-medium ${
        role === value ? "bg-black text-white" : "text-gray-600 hover:text-black"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-sm rounded-lg border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-2xl font-semibold text-black">Freight Forward</h1>
        <p className="mb-6 text-sm text-gray-500">Log in to continue</p>

        <div className="mb-6 flex gap-1 rounded border border-gray-200 p-1">
          {tab("admin", "Admin")}
          {tab("worker", "Worker")}
        </div>

        <form onSubmit={onSubmit}>
          <Field
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
          />
          <Field
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />

          {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

          <button type="submit" disabled={loading} className={`${btnPrimary} w-full`}>
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
