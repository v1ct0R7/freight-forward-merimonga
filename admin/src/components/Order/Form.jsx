import { useState } from "react";
import { call } from "../../api";
import Modal from "../common/Modal";
import Field from "../common/Field";
import SelectField from "../common/SelectField";
import { formatNumber } from "../common/format";
import { btnPrimary, btnSecondary } from "../common/ui";

// add / edit order (order = null means add)
const Form = ({ token, order, customers, onClose, onSaved }) => {
  const isEdit = Boolean(order);
  const sizeLocked = Boolean(order?.containerId);
  const [form, setForm] = useState({
    userId: order?.userId ? String(order.userId) : "",
    description: order?.description || "",
    weight: order ? String(order.weight) : "",
    length: order ? String(order.length) : "",
    width: order ? String(order.width) : "",
    height: order ? String(order.height) : "",
    quantity: order ? String(order.quantity) : "1",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (key) => (e) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  const volume = (Number(form.length) * Number(form.width) * Number(form.height) * Number(form.quantity)) / 1000000;

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const body = { ...form, userId: form.userId ? Number(form.userId) : null };
    if (isEdit) body.id = order.id;

    const data = await call(isEdit ? "/order/update" : "/order/add", token, body);
    setSaving(false);

    if (data.success) onSaved(data.message);
    else setError(data.message);
  };

  const customerOptions = [
    { value: "", label: customers.length ? "Select a customer" : "No customers yet" },
    ...customers.map((c) => ({ value: String(c.id), label: `${c.name} (${c.email})` })),
  ];

  const numberProps = { type: "number", min: "0", step: "any", required: true, disabled: sizeLocked };

  return (
    <Modal title={isEdit ? `Edit Order #${order.id}` : "Add Order"} onClose={onClose}>
      <form onSubmit={onSubmit}>
        <SelectField
          label="Customer"
          value={form.userId}
          onChange={change("userId")}
          options={customerOptions}
          required
        />
        <Field label="Description" value={form.description} onChange={change("description")} placeholder="What is being shipped" />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Pieces" value={form.quantity} onChange={change("quantity")} {...numberProps} min="1" step="1" />
          <Field label="Total weight (kg)" value={form.weight} onChange={change("weight")} {...numberProps} />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Field label="Length (cm)" value={form.length} onChange={change("length")} {...numberProps} />
          <Field label="Width (cm)" value={form.width} onChange={change("width")} {...numberProps} />
          <Field label="Height (cm)" value={form.height} onChange={change("height")} {...numberProps} />
        </div>

        {sizeLocked ? (
          <p className="mb-4 text-xs text-gray-500">
            This order is in a container. Remove it from the container to change its weight or size.
          </p>
        ) : (
          <p className="mb-4 text-sm text-gray-600">
            Volume: <span className="font-medium text-black">{volume > 0 ? `${formatNumber(volume, 4)} m³` : "—"}</span>
          </p>
        )}

        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={btnSecondary}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={btnPrimary}>
            {saving ? "Saving..." : isEdit ? "Save changes" : "Add order"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default Form;
