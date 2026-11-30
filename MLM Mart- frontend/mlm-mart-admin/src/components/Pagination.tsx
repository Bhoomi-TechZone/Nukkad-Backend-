import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (p: number) => void;
}) {
  if (pages <= 1) return null; // Optional: hide if only 1 page

  return (
    <div className="flex items-center justify-between gap-3 py-4 mt-auto border-t border-gray-100">
      <span className="text-sm text-gray-500">
        Page <span className="font-medium text-gray-800">{page}</span> of{" "}
        <span className="font-medium text-gray-800">{pages}</span>
      </span>
      <div className="flex items-center gap-2">
        <button
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-200 rounded-lg bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition text-sm font-medium"
        >
          <ChevronLeft size={16} /> Prev
        </button>
        <button
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
          className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-200 rounded-lg bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition text-sm font-medium"
        >
          Next <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}