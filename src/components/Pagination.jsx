import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, pageCount, onPageChange }) {
  if (pageCount <= 1) return null;

  return (
    <div className="flex items-center justify-end gap-2 p-4">
      <button type="button" className="btn-secondary px-3" onClick={() => onPageChange(page - 1)} disabled={page === 1} aria-label="Previous page">
        <ChevronLeft size={16} />
      </button>
      {Array.from({ length: pageCount }).map((_, index) => (
        <button
          key={index}
          type="button"
          onClick={() => onPageChange(index + 1)}
          className={`h-10 w-10 rounded-md text-sm font-black ${page === index + 1 ? 'bg-brand-600 text-white' : 'border border-slate-200 bg-white text-slate-700'}`}
        >
          {index + 1}
        </button>
      ))}
      <button type="button" className="btn-secondary px-3" onClick={() => onPageChange(page + 1)} disabled={page === pageCount} aria-label="Next page">
        <ChevronRight size={16} />
      </button>
    </div>
  );
}
