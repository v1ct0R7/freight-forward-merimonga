export const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })
    : "—";

export const formatNumber = (n, digits = 2) =>
  Number(n).toLocaleString(undefined, { maximumFractionDigits: digits });

export const formatSize = (order) => `${order.length} × ${order.width} × ${order.height} cm`;

export const containerName = (container) => container.name || `Container #${container.id}`;
