import { useState } from "react";
import { call } from "../api";
import PageHeader from "../components/common/PageHeader";
import ConfirmModal from "../components/common/ConfirmModal";
import Loading from "../components/common/Loading";
import Toast from "../components/common/Toast";
import { useToast } from "../components/common/useToast";
import { useFetch } from "../components/common/useFetch";
import List from "../components/Driver/List";
import Form from "../components/Driver/Form";

const Drivers = ({ token }) => {
  const driversFetch = useFetch("/driver/list", token);
  const companiesFetch = useFetch("/company/list", token);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { toast, showToast } = useToast();

  const drivers = driversFetch.data?.drivers || [];
  const companies = companiesFetch.data?.companies || [];
  const loading = driversFetch.loading || companiesFetch.loading;
  const error = driversFetch.error || companiesFetch.error;

  const reload = () => {
    driversFetch.reload();
    companiesFetch.reload();
  };

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (driver) => {
    setEditing(driver);
    setFormOpen(true);
  };

  const onSaved = (message) => {
    setFormOpen(false);
    showToast(message);
    reload();
  };

  const confirmDelete = async () => {
    const data = await call("/driver/remove", token, { id: deleting.id });
    setDeleting(null);
    showToast(data.message, data.success ? "success" : "error");
    if (data.success) reload();
  };

  return (
    <div>
      <PageHeader title="Drivers" actionLabel="Add Driver" onAction={openAdd} />

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? <Loading /> : <List drivers={drivers} onEdit={openEdit} onDelete={setDeleting} />}

      {formOpen && (
        <Form
          token={token}
          driver={editing}
          companies={companies}
          onClose={() => setFormOpen(false)}
          onSaved={onSaved}
        />
      )}

      {deleting && (
        <ConfirmModal
          title="Delete driver"
          message={`Delete "${deleting.name}"? Containers assigned to this driver will be reopened.`}
          onConfirm={confirmDelete}
          onClose={() => setDeleting(null)}
        />
      )}

      <Toast toast={toast} />
    </div>
  );
};

export default Drivers;
