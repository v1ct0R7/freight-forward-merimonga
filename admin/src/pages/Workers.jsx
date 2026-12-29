import { useState } from "react";
import { call } from "../api";
import PageHeader from "../components/common/PageHeader";
import ConfirmModal from "../components/common/ConfirmModal";
import Loading from "../components/common/Loading";
import Toast from "../components/common/Toast";
import { useToast } from "../components/common/useToast";
import { useFetch } from "../components/common/useFetch";
import List from "../components/Worker/List";
import Form from "../components/Worker/Form";

const Workers = ({ token }) => {
  const { data, loading, error, reload } = useFetch("/worker/list", token);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { toast, showToast } = useToast();

  const workers = data?.workers || [];

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (worker) => {
    setEditing(worker);
    setFormOpen(true);
  };

  const onSaved = (message) => {
    setFormOpen(false);
    showToast(message);
    reload();
  };

  const confirmDelete = async () => {
    const data = await call("/worker/remove", token, { id: deleting.id });
    setDeleting(null);
    showToast(data.message, data.success ? "success" : "error");
    if (data.success) reload();
  };

  return (
    <div>
      <PageHeader title="Workers" actionLabel="Add Worker" onAction={openAdd} />

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? <Loading /> : <List workers={workers} onEdit={openEdit} onDelete={setDeleting} />}

      {formOpen && (
        <Form token={token} worker={editing} onClose={() => setFormOpen(false)} onSaved={onSaved} />
      )}

      {deleting && (
        <ConfirmModal
          title="Delete worker"
          message={`Delete "${deleting.name}"? They will not be able to log in anymore. Their containers stay, and another worker can take them over.`}
          onConfirm={confirmDelete}
          onClose={() => setDeleting(null)}
        />
      )}

      <Toast toast={toast} />
    </div>
  );
};

export default Workers;
