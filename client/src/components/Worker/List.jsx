import { Pencil, Trash2 } from "lucide-react";
import { formatDate } from "../common/format";
import { iconBtn, tableWrap, tdClass, thClass } from "../common/ui";

const List = ({ workers, onEdit, onDelete }) => (
  <div className={tableWrap}>
    <table className="w-full text-sm">
      <thead className="bg-gray-50">
        <tr>
          <th className={thClass}>Name</th>
          <th className={thClass}>Email</th>
          <th className={thClass}>Status</th>
          <th className={thClass}>Created</th>
          <th className={`${thClass} text-right`}>Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-200">
        {workers.length === 0 && (
          <tr>
            <td colSpan={5} className="px-4 py-10 text-center text-gray-500">
              No workers yet
            </td>
          </tr>
        )}

        {workers.map((worker) => (
          <tr key={worker.id} className="hover:bg-gray-50">
            <td className={`${tdClass} font-medium text-black`}>{worker.name}</td>
            <td className={tdClass}>{worker.email}</td>
            <td className={tdClass}>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  worker.isActive ? "bg-black text-white" : "border border-gray-300 text-gray-500"
                }`}
              >
                {worker.isActive ? "Active" : "Inactive"}
              </span>
            </td>
            <td className={tdClass}>{formatDate(worker.createdAt)}</td>
            <td className={`${tdClass} text-right`}>
              <button type="button" className={iconBtn} onClick={() => onEdit(worker)} aria-label="Edit worker">
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                className={`${iconBtn} hover:text-red-600`}
                onClick={() => onDelete(worker)}
                aria-label="Delete worker"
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
