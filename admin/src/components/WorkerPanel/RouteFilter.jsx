import { PackagePlus, X } from "lucide-react";
import { NO_FILTER } from "./routeUtils";
import { btnPrimary, inputClass } from "../common/ui";

// one side of the route: every country with its cities
const PlaceSelect = ({ label, options, value, onChange }) => (
  <label className="block min-w-0">
    <span className="mb-1 block text-xs font-medium text-gray-700">{label}</span>
    <select className={inputClass} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Everywhere</option>
      {options.map((country) => (
        <optgroup key={country.value} label={country.label}>
          <option value={country.value}>
            All {country.label} ({country.count})
          </option>
          {country.cities.map((city) => (
            <option key={city.value} value={city.value}>
              {city.label} ({city.count})
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  </label>
);

// filters the pending orders by route, and puts the result in a container
const RouteFilter = ({ filter, onChange, origins, destinations, count, onAutoFill }) => {
  const hasRoute = Boolean(filter.origin && filter.destination);
  const isFiltered = Boolean(filter.origin || filter.destination);

  return (
    <div className="border-b border-gray-200 bg-white p-3">
      <div className="grid grid-cols-2 gap-3">
        <PlaceSelect
          label="Coming from"
          options={origins}
          value={filter.origin}
          onChange={(origin) => onChange({ ...filter, origin })}
        />
        <PlaceSelect
          label="Going to"
          options={destinations}
          value={filter.destination}
          onChange={(destination) => onChange({ ...filter, destination })}
        />
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={onAutoFill}
          disabled={!hasRoute || count === 0}
          className={`${btnPrimary} flex-1`}
        >
          <PackagePlus className="h-4 w-4" />
          Auto-fill a container
        </button>
        {isFiltered && (
          <button
            type="button"
            onClick={() => onChange(NO_FILTER)}
            className="inline-flex items-center gap-1 rounded px-2 py-2 text-sm text-gray-600 hover:bg-gray-100 hover:text-black"
          >
            <X className="h-4 w-4" />
            Clear
          </button>
        )}
      </div>
      {!hasRoute && (
        <p className="mt-2 text-xs text-gray-500">Choose both places to auto-fill a container with those orders.</p>
      )}
    </div>
  );
};

export default RouteFilter;
