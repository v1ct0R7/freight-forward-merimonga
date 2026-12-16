import { useState } from "react";
import { call } from "../../api";
import Modal from "../common/Modal";
import Field from "../common/Field";
import { btnPrimary, btnSecondary } from "../common/ui";

// add / edit worker (worker = null means add)
const Form = ({ token, worker, onClose, onSaved }) => {
  const isEdit = Boolean(worker);
  const [form, setForm] = useState({
    name: worker?.name || "",
    email: worker?.email || "",
    password: "",
    isActive: worker ? worker.isActive : true,
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const change = (key) => (e) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const body = { name: form.name, email: form.email, password: form.password };
    if (isEdit) {
      body.id = worker.id;
      body.isActive = form.isActive;
      if (!body.password) delete body.password;
    }

    const data = await call(isEdit ? "/worker/update" : "/worker/add", token, body);
    setSaving(false);

    if (data.success) onSaved(data.message);
    else setError(data.message);
  };

  return (
    <Modal title={isEdit ? "Edit Worker" : "Add Worker"} onClose={onClose}>
      <form onSubmit={onSubmit}>
        <Field label="Full name" value={form.name} onChange={change("name")} required />
        <Field label="Email (login)" type="email" value={form.email} onChange={change("email")} required />
        <Field
          label={isEdit ? "New password" : "Password"}
          type="password"
          value={form.password}
          onChange={change("password")}
          required={!isEdit}
          minLength={8}
          autoComplete="new-password"
          hint={isEdit ? "Leave empty to keep the current password" : "At least 8 characters"}
        />

        {isEdit && (
          <label className="mb-4 flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => {
                const checked = e.target.checked;
                setForm((f) => ({ ...f, isActive: checked }));
              }}
              className="h-4 w-4 accent-black"
            />
            Active (an inactive worker cannot log in)
          </label>
        )}

        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={btnSecondary}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={btnPrimary}>
            {saving ? "Saving..." : isEdit ? "Save changes" : "Add worker"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default Form;
