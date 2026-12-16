import { Pencil, Trash2 } from "lucide-react";
import { iconBtn, tableWrap, tdClass, thClass } from "../common/ui";

const List = ({ drivers, onEdit, onDelete }) => (
  <div className={tableWrap}>
    <table className="w-full text-sm">
      <thead className="bg-gray-50">
        <tr>
          <th className={thClass}>Name</th>
          <th className={thClass}>Email</th>
          <th className={thClass}>Phone</th>
          <th className={thClass}>License</th>
          <th className={thClass}>Company</th>
          <th className={`${thClass} text-right`}>Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200">
        {drivers.length === 0 && (
          <tr>
            <td colSpan={6} className="px-4 py-10 text-center text-gray-500">
              No drivers yet
            </td>
          </tr>
        )}

        {drivers.map((driver) => (
          <tr key={driver.id} className="hover:bg-gray-50">
            <td className={`${tdClass} font-medium text-black`}>{driver.name}</td>
            <td className={tdClass}>{driver.email}</td>
            <td className={tdClass}>{driver.phone || "—"}</td>
            <td className={tdClass}>{driver.licenseNumber || "—"}</td>
            <td className={tdClass}>
              {driver.Company ? (
                driver.Company.name
              ) : (
                <span className="rounded-full border border-gray-300 px-2.5 py-0.5 text-xs text-gray-500">
                  Not assigned
                </span>
              )}
            </td>
            <td className={`${tdClass} text-right`}>
              <button type="button" className={iconBtn} onClick={() => onEdit(driver)} aria-label="Edit driver">
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                className={`${iconBtn} hover:text-red-600`}
                onClick={() => onDelete(driver)}
                aria-label="Delete driver"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default List;
