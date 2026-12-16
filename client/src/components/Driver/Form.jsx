import { useState } from "react";
import { call } from "../../api";
import Modal from "../common/Modal";
import Field from "../common/Field";
import SelectField from "../common/SelectField";
import { btnPrimary, btnSecondary } from "../common/ui";

// add / edit driver (driver = null means add)
const Form = ({ token, driver, companies, onClose, onSaved }) => {
  const isEdit = Boolean(driver);
  const [form, setForm] = useState({
    name: driver?.name || "",
    email: driver?.email || "",
    password: "",
    phone: driver?.phone || "",
    licenseNumber: driver?.licenseNumber || "",
    companyId: driver?.companyId ? String(driver.companyId) : "",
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

    const body = { ...form, companyId: form.companyId ? Number(form.companyId) : null };
    if (isEdit) {
      body.id = driver.id;
      if (!body.password) delete body.password;
    }

    const data = await call(isEdit ? "/driver/update" : "/driver/add", token, body);
    setSaving(false);

    if (data.success) onSaved(data.message);
    else setError(data.message);
  };

  const companyOptions = [
    { value: "", label: "Not assigned" },
    ...companies.map((c) => ({ value: String(c.id), label: c.name })),
  ];

  return (
    <Modal title={isEdit ? "Edit Driver" : "Add Driver"} onClose={onClose}>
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
        <Field label="Phone" type="tel" value={form.phone} onChange={change("phone")} />
        <Field label="License number" value={form.licenseNumber} onChange={change("licenseNumber")} />
        <SelectField label="Company" value={form.companyId} onChange={change("companyId")} options={companyOptions} />

        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={btnSecondary}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={btnPrimary}>
            {saving ? "Saving..." : isEdit ? "Save changes" : "Add driver"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default Form;
