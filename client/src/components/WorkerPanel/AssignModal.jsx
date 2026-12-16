import { useState } from "react";
import { call } from "../../api";
import Modal from "../common/Modal";
import { containerName } from "../common/format";
import { btnPrimary, btnSecondary } from "../common/ui";

// pick the company or the driver the container goes to
const AssignModal = ({ token, container, companies, drivers, onClose, onSaved }) => {
  const [tab, setTab] = useState(container.Driver ? "driver" : "company");
  const [selected, setSelected] = useState(() => {
    if (container.Driver) return container.Driver.id;
    if (container.Company) return container.Company.id;
    return null;
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const rows =
    tab === "company"
      ? companies.map((c) => ({ id: c.id, name: c.name, detail: "" }))
      : drivers.map((d) => ({ id: d.id, name: d.name, detail: d.Company ? d.Company.name : "No company" }));

  const switchTab = (value) => {
    setTab(value);
    // keep the current assignment selected only on its own tab
    if (value === "company") setSelected(container.Company ? container.Company.id : null);
    else setSelected(container.Driver ? container.Driver.id : null);
    setError("");
  };

  const onSubmit = async () => {
    setSaving(true);
    setError("");

    const body = { id: container.id };
    if (tab === "company") body.companyId = selected;
    else body.driverId = selected;

    const data = await call("/container/assign", token, body);
    setSaving(false);

    if (data.success) onSaved(data.message);
    else setError(data.message);
  };

  const tabButton = (value, label) => (
    <button
      type="button"
      onClick={() => switchTab(value)}
      className={`flex-1 rounded py-2 text-sm font-medium ${
        tab === value ? "bg-black text-white" : "text-gray-600 hover:text-black"
      }`}
    >
      {label}
    </button>
  );

  return (
    <Modal title={`Assign ${containerName(container)}`} onClose={onClose}>
      <div className="mb-4 flex gap-1 rounded border border-gray-200 p-1">
        {tabButton("company", "Companies")}
        {tabButton("driver", "Drivers")}
      </div>

      <div role="radiogroup" className="mb-4 max-h-72 space-y-2 overflow-y-auto">
        {rows.length === 0 && (
          <p className="py-8 text-center text-sm text-gray-500">
            No {tab === "company" ? "companies" : "drivers"} yet. The admin needs to add them first.
          </p>
        )}

        {rows.map((row) => {
          const active = selected === row.id;
          return (
            <button
              key={row.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setSelected(row.id)}
              className={`flex w-full items-center justify-between rounded border px-3 py-2.5 text-left text-sm ${
                active ? "border-black bg-black text-white" : "border-gray-300 hover:bg-gray-50"
              }`}
            >
              <span className="font-medium">{row.name}</span>
              {row.detail && <span className={active ? "text-gray-300" : "text-gray-500"}>{row.detail}</span>}
            </button>
          );
        })}
      </div>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className={btnSecondary}>
          Cancel
        </button>
        <button type="button" onClick={onSubmit} disabled={saving || selected === null} className={btnPrimary}>
          {saving ? "Saving..." : "Assign"}
        </button>
      </div>
    </Modal>
  );
};

export default AssignModal;
