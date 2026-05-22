import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 p-4 text-center">
      <div>
        <p className="text-sm font-black uppercase tracking-wide text-brand-600">404</p>
        <h1 className="mt-2 text-3xl font-black">Page not found</h1>
        <Link to="/dashboard" className="btn-primary mt-6">
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
