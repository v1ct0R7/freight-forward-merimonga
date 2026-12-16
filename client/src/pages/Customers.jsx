import { useState } from "react";
import { call } from "../api";
import PageHeader from "../components/common/PageHeader";
import ConfirmModal from "../components/common/ConfirmModal";
import Loading from "../components/common/Loading";
import Toast from "../components/common/Toast";
import { useToast } from "../components/common/useToast";
import { useFetch } from "../components/common/useFetch";
import List from "../components/Customer/List";

const Customers = ({ token }) => {
  const { data, loading, error, reload } = useFetch("/customer/list", token);
  const [deleting, setDeleting] = useState(null);
  const { toast, showToast } = useToast();

  const customers = data?.customers || [];

  const confirmDelete = async () => {
    const data = await call("/customer/remove", token, { id: deleting.id });
    setDeleting(null);
    showToast(data.message, data.success ? "success" : "error");
    if (data.success) reload();
  };

  return (
    <div>
      <PageHeader title="Customers" />

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? <Loading /> : <List customers={customers} onDelete={setDeleting} />}

      {deleting && (
        <ConfirmModal
          title="Delete customer"
          message={`Delete "${deleting.name}"? Their orders are kept.`}
          onConfirm={confirmDelete}
          onClose={() => setDeleting(null)}
        />
      )}

      <Toast toast={toast} />
    </div>
  );
};

export default Customers;
