export const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
    : "—";

export const formatNumber = (n, digits = 2) =>
  Number(n).toLocaleString(undefined, { maximumFractionDigits: digits });

// "2 × (120 × 80 × 140 cm)" when the order has more than one piece
export const formatSize = (order) => {
  const size = `${order.length} × ${order.width} × ${order.height} cm`;
  return order.quantity > 1 ? `${order.quantity} × (${size})` : size;
};

export const containerName = (container) => container.name || `Container #${container.id}`;
