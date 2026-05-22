import { LockKeyhole, MonitorCog } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { SHOP_NAME } from '../utils/constants.js';

export default function LoginPage() {
  const { login, user, isAdmin, loading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <LoadingSpinner fullScreen />;
  if (user && isAdmin) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await login(form.email, form.password);
      showToast('Admin login successful.');
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen bg-slate-100 lg:grid-cols-[1fr_0.9fr]">
      <section className="hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-md bg-brand-600 font-black">PC</div>
          <div>
            <p className="text-lg font-black">{SHOP_NAME}</p>
            <p className="text-sm text-slate-400">Secure admin dashboard</p>
          </div>
        </div>
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-blue-200">Firebase powered control room</p>
          <h1 className="mt-3 max-w-xl text-4xl font-black leading-tight">Manage products, stock, orders, customers, and sales from one place.</h1>
        </div>
        <p className="text-sm text-slate-400">Only users with `role: "admin"` in Firestore can enter.</p>
      </section>

      <section className="grid place-items-center p-4">
        <div className="card w-full max-w-md p-6">
          <div className="mb-6 text-center">
            <MonitorCog className="mx-auto text-brand-600" size={42} />
            <h1 className="mt-3 text-2xl font-black">Admin Login</h1>
            <p className="mt-1 text-sm text-slate-500">{SHOP_NAME}</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <label>
              <span className="label">Email address</span>
              <input className="input" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            </label>
            <label>
              <span className="label">Password</span>
              <input className="input" type="password" required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
            </label>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              <LockKeyhole size={18} />
              {submitting ? 'Signing in...' : 'Login securely'}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
