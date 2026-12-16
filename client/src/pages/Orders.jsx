import { useState } from "react";
import { call } from "../api";
import PageHeader from "../components/common/PageHeader";
import ConfirmModal from "../components/common/ConfirmModal";
import Loading from "../components/common/Loading";
import Toast from "../components/common/Toast";
import { useToast } from "../components/common/useToast";
import { useFetch } from "../components/common/useFetch";
import List from "../components/Order/List";
import Form from "../components/Order/Form";

const Orders = ({ token }) => {
  const ordersFetch = useFetch("/order/list", token);
  const customersFetch = useFetch("/customer/list", token);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const { toast, showToast } = useToast();

  const orders = ordersFetch.data?.orders || [];
  const customers = customersFetch.data?.customers || [];
  const loading = ordersFetch.loading || customersFetch.loading;
  const error = ordersFetch.error || customersFetch.error;

  const reload = () => {
    ordersFetch.reload();
    customersFetch.reload();
  };

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (order) => {
    setEditing(order);
    setFormOpen(true);
  };

  const onSaved = (message) => {
    setFormOpen(false);
    showToast(message);
    reload();
  };

  const confirmDelete = async () => {
    const data = await call("/order/remove", token, { id: deleting.id });
    setDeleting(null);
    showToast(data.message, data.success ? "success" : "error");
    if (data.success) reload();
  };

  return (
    <div>
      <PageHeader title="Orders" actionLabel="Add Order" onAction={openAdd} />

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? <Loading /> : <List orders={orders} onEdit={openEdit} onDelete={setDeleting} />}

      {formOpen && (
        <Form
          token={token}
          order={editing}
          customers={customers}
          onClose={() => setFormOpen(false)}
          onSaved={onSaved}
        />
      )}

      {deleting && (
        <ConfirmModal
          title="Delete order"
          message={`Delete order #${deleting.id}? If it is inside a container it will be removed from it.`}
          onConfirm={confirmDelete}
          onClose={() => setDeleting(null)}
        />
      )}

      <Toast toast={toast} />
    </div>
  );
};

export default Orders;
