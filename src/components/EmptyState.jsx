import { SearchX } from 'lucide-react';

export default function EmptyState({ title = 'No data found', message = 'Try a different search or add new data.' }) {
  return (
    <div className="grid min-h-56 place-items-center p-8 text-center">
      <div>
        <SearchX className="mx-auto mb-3 text-brand-600" size={36} />
        <h3 className="text-lg font-black">{title}</h3>
        <p className="mt-1 text-sm text-slate-500">{message}</p>
      </div>
    </div>
  );
}
