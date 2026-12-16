import { useState } from "react";
import { call } from "../../api";
import Modal from "../common/Modal";
import Field from "../common/Field";
import { btnPrimary, btnSecondary } from "../common/ui";

// add / edit company (company = null means add)
const Form = ({ token, company, onClose, onSaved }) => {
  const isEdit = Boolean(company);
  const [form, setForm] = useState({
    name: company?.name || "",
    email: company?.email || "",
    password: "",
    phone: company?.phone || "",
    address: company?.address || "",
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

    const body = { ...form };
    if (isEdit) {
      body.id = company.id;
      if (!body.password) delete body.password;
    }

    const data = await call(isEdit ? "/company/update" : "/company/add", token, body);
    setSaving(false);

    if (data.success) onSaved(data.message);
    else setError(data.message);
  };

  return (
    <Modal title={isEdit ? "Edit Company" : "Add Company"} onClose={onClose}>
      <form onSubmit={onSubmit}>
        <Field label="Company name" value={form.name} onChange={change("name")} required />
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
        <Field label="Phone" type="tel" value={form.phone} onChange={change("phone")} />
        <Field label="Address" value={form.address} onChange={change("address")} />

        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={btnSecondary}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={btnPrimary}>
            {saving ? "Saving..." : isEdit ? "Save changes" : "Add company"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default Form;
