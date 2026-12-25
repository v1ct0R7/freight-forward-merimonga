const styles = {
  pending: "border border-gray-300 text-gray-600",
  in_container: "bg-gray-200 text-black",
  completed: "bg-black text-white",
  picked_up: "bg-blue-100 text-blue-800",
  delivered: "bg-green-100 text-green-800",
};

const labels = {
  pending: "Pending",
  in_container: "In container",
  completed: "Completed",
  picked_up: "Picked up",
  delivered: "Delivered",
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status] || styles.pending}`}
  >
    {labels[status] || status}
  </span>
);

export default StatusBadge;
