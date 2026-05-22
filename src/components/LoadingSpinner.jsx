import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  return (
    <div className={`grid place-items-center ${fullScreen ? 'min-h-screen' : 'min-h-56'}`}>
      <div className="flex items-center gap-3 rounded-lg bg-white px-5 py-4 shadow-soft">
        <Loader2 className="animate-spin text-brand-600" />
        <span className="text-sm font-bold text-slate-700">{label}</span>
      </div>
    </div>
  );
}
