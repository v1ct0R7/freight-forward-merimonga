import { useId } from "react";
import { inputClass } from "./ui";

// label + select, options = [{ value, label }]
const SelectField = ({ label, options, hint, ...props }) => {
  const id = useId();

  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </label>
      <select id={id} className={inputClass} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
    </div>
  );
};

export default SelectField;
