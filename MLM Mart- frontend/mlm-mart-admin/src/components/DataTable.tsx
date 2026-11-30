import { ReactNode } from "react";
import { Inbox } from "lucide-react";

export interface Column<T> {
  header: string;
  render: (row: T) => ReactNode;
  align?: "left" | "center" | "right";
  width?: string;
}

interface Props<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  onRowClick?: (row: T) => void;
  card?: boolean;
  emptyText?: string;
  emptyIcon?: ReactNode;
}

export default function DataTable<T extends { _id: string }>({
  columns,
  data,
  loading,
  onRowClick,
  card = true,
  emptyText = "No records found",
  emptyIcon,
}: Props<T>) {
  const table = (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left text-gray-800">
        <thead>
          <tr className="border-b border-gray-100 bg-gray-200">
            {columns.map((c) => (
              <th
                key={c.header}
                className={`px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap ${
                  c.width ?? ""
                } ${c.align === "right" ? "text-right" : c.align === "center" ? "text-center" : ""}`}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <tr key={i}>
                {columns.map((c) => (
                  <td key={c.header} className="px-4 py-4">
                    <div className="h-4 bg-gray-100 rounded animate-pulse" />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-16">
                <div className="flex flex-col items-center justify-center text-center">
                  <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center text-gray-300 mb-3">
                    {emptyIcon ?? <Inbox size={26} />}
                  </div>
                  <p className="text-sm font-medium text-gray-700">{emptyText}</p>
                </div>
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr
                key={row._id}
                onClick={() => onRowClick?.(row)}
                className={`transition ${
                  onRowClick ? "cursor-pointer hover:bg-indigo-50/40" : "hover:bg-gray-50/70"
                }`}
              >
                {columns.map((c) => (
                  <td
                    key={c.header}
                    className={`px-4 py-3 align-middle ${
                      c.align === "right"
                        ? "text-right"
                        : c.align === "center"
                        ? "text-center"
                        : ""
                    }`}
                  >
                    {c.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  if (!card) return table;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {table}
    </div>
  );
}