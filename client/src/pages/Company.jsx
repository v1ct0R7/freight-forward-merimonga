import { useState } from "react";
import { call } from "../api";
import PageHeader from "../components/common/PageHeader";
import ConfirmModal from "../components/common/ConfirmModal";
import Loading from "../components/common/Loading";
import Toast from "../components/common/Toast";
import { useToast } from "../components/common/useToast";
import { useFetch } from "../components/common/useFetch";
import List from "../components/Company/List";
import Form from "../components/Company/Form";

const Company = ({ token }) => {
  const { data, loading, error, reload } = useFetch("/company/list", token);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { toast, showToast } = useToast();

  const companies = data?.companies || [];

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (company) => {
    setEditing(company);
    setFormOpen(true);
  };

  const onSaved = (message) => {
    setFormOpen(false);
    showToast(message);
    reload();
  };

  const confirmDelete = async () => {
    const data = await call("/company/remove", token, { id: deleting.id });
    setDeleting(null);
    showToast(data.message, data.success ? "success" : "error");
    if (data.success) reload();
  };

  const unassignDriver = async (driver) => {
    const data = await call("/driver/assign", token, { driverId: driver.id, companyId: null });
    showToast(data.message, data.success ? "success" : "error");
    if (data.success) reload();
  };

  return (
    <div>
      <PageHeader title="Companies" actionLabel="Add Company" onAction={openAdd} />

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <Loading />
      ) : (
        <List companies={companies} onEdit={openEdit} onDelete={setDeleting} onUnassign={unassignDriver} />
      )}

      {formOpen && (
        <Form token={token} company={editing} onClose={() => setFormOpen(false)} onSaved={onSaved} />
      )}

      {deleting && (
        <ConfirmModal
          title="Delete company"
          message={`Delete "${deleting.name}"? Its drivers will become unassigned and containers assigned to it will be reopened.`}
          onConfirm={confirmDelete}
          onClose={() => setDeleting(null)}
        />
      )}

      <Toast toast={toast} />
    </div>
  );
};

export default Company;
