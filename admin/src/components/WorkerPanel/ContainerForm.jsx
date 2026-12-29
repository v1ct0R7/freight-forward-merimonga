import { useState } from "react";
import { call } from "../../api";
import Modal from "../common/Modal";
import Field from "../common/Field";
import SelectField from "../common/SelectField";
import { formatNumber } from "../common/format";
import { btnPrimary, btnSecondary } from "../common/ui";

// create / edit container (container = null means create)
const ContainerForm = ({ token, container, containerTypes, onClose, onSaved }) => {
  const isEdit = Boolean(container);
  const [name, setName] = useState(container?.name || "");
  const [type, setType] = useState(container?.type || containerTypes[0].type);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const body = { name, type };
    if (isEdit) body.id = container.id;

    const data = await call(isEdit ? "/container/update" : "/container/create", token, body);
    setSaving(false);

    if (data.success) onSaved(data.message);
    else setError(data.message);
  };

  return (
    <Modal title={isEdit ? "Edit Container" : "Create Container"} onClose={onClose}>
      <form onSubmit={onSubmit}>
        <Field
          label="Name (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. container number"
          maxLength={60}
        />
        <SelectField
          label="Type"
          value={type}
          onChange={(e) => setType(e.target.value)}
          options={containerTypes.map((t) => ({
            value: t.type,
            label: `${t.label} — ${formatNumber(t.usable)} m³ usable`,
          }))}
        />

        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className={btnSecondary}>
            Cancel
          </button>
          <button type="submit" disabled={saving} className={btnPrimary}>
            {saving ? "Saving..." : isEdit ? "Save changes" : "Create container"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ContainerForm;
