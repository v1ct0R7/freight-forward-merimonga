import { useState } from "react";
import Modal from "./Modal";
import { btnDanger, btnSecondary } from "./ui";

// "are you sure?" popup, onConfirm can be async
const ConfirmModal = ({ title, message, confirmLabel = "Delete", onConfirm, onClose }) => {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    await onConfirm();
    setBusy(false);
  };

  return (
    <Modal title={title} onClose={onClose}>
      <p className="mb-6 text-sm text-gray-600">{message}</p>
      <div className="flex justify-end gap-3">
        <button type="button" onClick={onClose} className={btnSecondary}>
          Cancel
        </button>
        <button type="button" onClick={handleConfirm} disabled={busy} className={btnDanger}>
          {busy ? "Please wait..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
};

export default ConfirmModal;
