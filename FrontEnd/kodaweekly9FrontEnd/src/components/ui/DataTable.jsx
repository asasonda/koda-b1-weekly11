import { ArrowDown } from "lucide-react";

export function DataTable({
  columns = [],
  data = [],
  rowKey = "id",
  emptyMessage = "No data available.",
  footer,
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-[#F8FAFC]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 lg:px-6 lg:py-3.5 lg:text-[11px]"
                >
                  <div className="flex items-center gap-1">
                    <span>{col.label}</span>
                    {col.sortable && <ArrowDown className="h-3 w-3" />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-xs text-slate-500 lg:px-6 lg:text-sm"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={row[rowKey]}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`whitespace-nowrap px-4 py-3 text-xs lg:px-6 lg:py-4 lg:text-[13px] ${
                        col.className || "text-slate-600"
                      }`}
                    >
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {footer}
    </div>
  );
}
