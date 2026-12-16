import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { iconBtn, tableWrap, tdClass, thClass } from "../common/ui";

// companies table, click a row to see the drivers assigned to the company
const List = ({ companies, onEdit, onDelete, onUnassign }) => {
  const [expanded, setExpanded] = useState(null);

  const toggle = (id) => setExpanded((current) => (current === id ? null : id));

  return (
    <div className={tableWrap}>
      <table className="w-full text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className={`${thClass} w-10`}></th>
            <th className={thClass}>Name</th>
            <th className={thClass}>Email</th>
            <th className={thClass}>Phone</th>
            <th className={thClass}>Address</th>
            <th className={thClass}>Drivers</th>
            <th className={`${thClass} text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {companies.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-10 text-center text-gray-500">
                No companies yet
              </td>
            </tr>
          )}

          {companies.map((company) => {
            const isOpen = expanded === company.id;
            return (
              <Fragment key={company.id}>
                <tr onClick={() => toggle(company.id)} className="cursor-pointer hover:bg-gray-50">
                  <td className={tdClass}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-label={isOpen ? "Hide drivers" : "Show drivers"}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggle(company.id);
                      }}
                      className={iconBtn}
                    >
                      {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </button>
                  </td>
                  <td className={`${tdClass} font-medium text-black`}>{company.name}</td>
                  <td className={tdClass}>{company.email}</td>
                  <td className={tdClass}>{company.phone || "—"}</td>
                  <td className={tdClass}>{company.address || "—"}</td>
                  <td className={tdClass}>{company.Drivers.length}</td>
                  <td className={`${tdClass} text-right`} onClick={(e) => e.stopPropagation()}>
                    <button type="button" className={iconBtn} onClick={() => onEdit(company)} aria-label="Edit company">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      className={`${iconBtn} hover:text-red-600`}
                      onClick={() => onDelete(company)}
                      aria-label="Delete company"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>

                {isOpen && (
                  <tr className="bg-gray-50">
                    <td></td>
                    <td colSpan={6} className="px-4 py-4">
                      {company.Drivers.length === 0 ? (
                        <p className="text-gray-500">No drivers assigned to this company yet.</p>
                      ) : (
                        <table className="w-full overflow-hidden rounded border border-gray-200 bg-white text-sm">
                          <thead>
                            <tr className="border-b border-gray-200">
                              <th className={thClass}>Driver</th>
                              <th className={thClass}>Email</th>
                              <th className={thClass}>Phone</th>
                              <th className={thClass}>License</th>
                              <th className={`${thClass} text-right`}></th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {company.Drivers.map((driver) => (
                              <tr key={driver.id}>
                                <td className={`${tdClass} font-medium text-black`}>{driver.name}</td>
                                <td className={tdClass}>{driver.email}</td>
                                <td className={tdClass}>{driver.phone || "—"}</td>
                                <td className={tdClass}>{driver.licenseNumber || "—"}</td>
                                <td className={`${tdClass} text-right`}>
                                  <button
                                    type="button"
                                    onClick={() => onUnassign(driver)}
                                    className="text-xs font-medium text-gray-600 underline hover:text-black"
                                  >
                                    Unassign
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default List;
