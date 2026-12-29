import { ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { iconBtn } from "../common/ui";

// minimizes every container of a column, or expands them when all are already minimized
const MinimizeAll = ({ containers, minimized, onChange }) => {
  if (containers.length === 0) return null;
  const ids = containers.map((container) => container.id);
  const allMinimized = ids.every((id) => minimized.includes(id));
  const label = allMinimized ? "Expand all" : "Minimize all";
  const Icon = allMinimized ? ChevronsUpDown : ChevronsDownUp;

  return (
    <button type="button" className={iconBtn} onClick={() => onChange(ids, !allMinimized)} aria-label={label} title={label}>
      <Icon className="h-4 w-4" />
    </button>
  );
};

export default MinimizeAll;
