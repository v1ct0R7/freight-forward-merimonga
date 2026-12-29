import { formatNumber } from "../common/format";

// how full a container is. 100% is all the usable space, not every corner of the container
const FillBar = ({ percent, volume, weight, container }) => (
  <>
    <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
      <span className="text-lg font-semibold text-black">{percent}%</span>
      <span className="text-right text-xs text-gray-500">
        {formatNumber(volume)} / {formatNumber(container.usable)} m³ · {formatNumber(weight)} /{" "}
        {formatNumber(container.maxWeight)} kg
      </span>
    </div>
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
      <div className="h-full rounded-full bg-black transition-all" style={{ width: `${Math.min(percent, 100)}%` }} />
    </div>
  </>
);

export default FillBar;
