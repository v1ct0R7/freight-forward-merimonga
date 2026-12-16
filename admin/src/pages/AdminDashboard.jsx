import { useFetch } from "../components/common/useFetch";
import Loading from "../components/common/Loading";
import { formatNumber } from "../components/common/format";
import { tableWrap, tdClass, thClass } from "../components/common/ui";

const StatCard = ({ label, value }) => (
  <div className="rounded-lg border border-gray-200 p-5">
    <p className="text-sm text-gray-500">{label}</p>
    <p className="mt-1 text-3xl font-semibold text-black">{value}</p>
  </div>
);

const Bar = ({ percent }) => (
  <div className="h-2 w-full min-w-24 overflow-hidden rounded-full bg-gray-200">
    <div className="h-full rounded-full bg-black" style={{ width: `${Math.min(Math.max(percent, 0), 100)}%` }} />
  </div>
);

const AdminDashboard = ({ token }) => {
  const { data, error } = useFetch("/admin/stats", token);
  const stats = data?.stats;

  if (!stats) {
    return (
      <div>
        <h1 className="mb-6 text-2xl font-semibold text-black">Dashboard</h1>
        {error ? <p className="text-sm text-red-600">{error}</p> : <Loading />}
      </div>
    );
  }

  const { orders, containers, workerStats } = stats;
  const share = (n) => (orders.total ? (n / orders.total) * 100 : 0);

  const ranked = [...workerStats].sort(
    (a, b) => b.ordersHandled - a.ordersHandled || b.containersCompleted - a.containersCompleted,
  );
  const maxHandled = Math.max(1, ...ranked.map((w) => w.ordersHandled));

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-black">Dashboard</h1>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Companies" value={stats.companies} />
        <StatCard label="Drivers" value={stats.drivers} />
        <StatCard label="Workers" value={stats.workers} />
        <StatCard label="Customers" value={stats.customers} />
      </div>

      <h2 className="mb-3 text-lg font-semibold text-black">Orders</h2>
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total orders" value={orders.total} />
        <StatCard label="Pending" value={orders.pending} />
        <StatCard label="In containers" value={orders.inContainer} />
        <StatCard label="Completed" value={orders.completed} />
      </div>

      <div className="mb-8 rounded-lg border border-gray-200 p-5">
        <div className="mb-3 flex items-center justify-between text-sm">
          <span className="text-gray-500">Order progress</span>
          <span className="text-gray-500">
            Containers: {containers.open} open · {containers.completed} completed
          </span>
        </div>
        <div className="flex h-3 w-full overflow-hidden rounded-full bg-gray-100">
          <div className="bg-black" style={{ width: `${share(orders.completed)}%` }} title="Completed" />
          <div className="bg-gray-500" style={{ width: `${share(orders.inContainer)}%` }} title="In containers" />
          <div className="bg-gray-300" style={{ width: `${share(orders.pending)}%` }} title="Pending" />
        </div>
        <div className="mt-3 flex gap-5 text-xs text-gray-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-black" /> Completed
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-gray-500" /> In containers
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-gray-300" /> Pending
          </span>
        </div>
      </div>

      <h2 className="mb-3 text-lg font-semibold text-black">Worker performance</h2>
      <div className={tableWrap}>
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className={`${thClass} w-10`}>#</th>
              <th className={thClass}>Worker</th>
              <th className={thClass}>Orders handled</th>
              <th className={thClass}>Volume loaded</th>
              <th className={thClass}>Containers created</th>
              <th className={thClass}>Containers completed</th>
              <th className={thClass}>Average fill</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {ranked.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                  No workers yet
                </td>
              </tr>
            )}

            {ranked.map((worker, index) => (
              <tr key={worker.id} className="hover:bg-gray-50">
                <td className={tdClass}>{index + 1}</td>
                <td className={tdClass}>
                  <p className="font-medium text-black">
                    {worker.name}
                    {!worker.isActive && <span className="ml-2 text-xs font-normal text-gray-400">(inactive)</span>}
                  </p>
                  <p className="text-xs text-gray-500">{worker.email}</p>
                </td>
                <td className={tdClass}>
                  <div className="flex items-center gap-3">
                    <span className="w-8 font-medium text-black">{worker.ordersHandled}</span>
                    <Bar percent={(worker.ordersHandled / maxHandled) * 100} />
                  </div>
                </td>
                <td className={`${tdClass} whitespace-nowrap`}>{formatNumber(worker.volumeLoaded)} m³</td>
                <td className={tdClass}>{worker.containersCreated}</td>
                <td className={tdClass}>{worker.containersCompleted}</td>
                <td className={tdClass}>
                  {worker.containersCompleted > 0 ? (
                    <div className="flex items-center gap-3">
                      <span className="w-12 font-medium text-black">{worker.avgFill}%</span>
                      <Bar percent={worker.avgFill} />
                    </div>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-gray-500">
        Average fill is how full the containers were on average when the worker completed them.
      </p>
    </div>
  );
};

export default AdminDashboard;
