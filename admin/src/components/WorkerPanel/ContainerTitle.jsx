import { ChevronDown, ChevronRight } from "lucide-react";
import { containerName } from "../common/format";

// name of a container with the arrow that minimizes it. Minimized, only this line and the % are visible
const ContainerTitle = ({ container, percent, minimized, onToggle }) => {
  const Arrow = minimized ? ChevronRight : ChevronDown;

  return (
    <>
      <button
        type="button"
        onClick={() => onToggle(container.id)}
        aria-expanded={!minimized}
        title={minimized ? "Expand" : "Minimize"}
        className="flex w-full min-w-0 items-center gap-1.5 rounded text-left font-semibold text-black outline-none focus-visible:ring-2 focus-visible:ring-black"
      >
        <Arrow className="h-4 w-4 shrink-0 text-gray-500" />
        <span className="min-w-0 flex-1 truncate">{containerName(container)}</span>
        {minimized && <span className="shrink-0">{percent}%</span>}
      </button>
      {container.noOwner && !minimized && (
        <p className="my-1 rounded bg-gray-100 px-2 py-1 text-xs text-gray-700">
          The worker who created it was deleted. It becomes yours when you change it.
        </p>
      )}
    </>
  );
};

export default ContainerTitle;
