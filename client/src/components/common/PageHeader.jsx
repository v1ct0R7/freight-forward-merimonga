import { Plus } from "lucide-react";
import { btnPrimary } from "./ui";

// page title on the left, add button on the same row on the right
const PageHeader = ({ title, actionLabel, onAction }) => (
  <div className="mb-6 flex items-center justify-between gap-4">
    <h1 className="text-2xl font-semibold text-black">{title}</h1>
    {actionLabel && (
      <button type="button" onClick={onAction} className={btnPrimary}>
        <Plus className="h-4 w-4" />
        {actionLabel}
      </button>
    )}
  </div>
);

export default PageHeader;
