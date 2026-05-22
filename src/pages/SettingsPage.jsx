import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useState } from 'react';
import { db, firebaseReady } from '../firebase/config.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { SHOP_NAME } from '../utils/constants.js';

export default function SettingsPage() {
  const { user, profile } = useAuth();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  async function refreshAdminProfile() {
    if (!firebaseReady || !user) {
      showToast('Firebase is not configured.', 'error');
      return;
    }
    setSaving(true);
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          uid: user.uid,
          email: user.email,
          name: profile?.name || user.displayName || 'Admin',
          role: 'admin',
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
      showToast('Admin profile saved.');
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="card p-5">
        <h1 className="text-2xl font-black">Settings</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          This dashboard is a separate Vercel app that connects to the same Firebase project as the customer ecommerce website.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="text-xl font-black">Store profile</h2>
          <div className="mt-4 grid gap-4">
            <label>
              <span className="label">Shop name</span>
              <input className="input" readOnly value={SHOP_NAME} />
            </label>
            <label>
              <span className="label">Firebase project</span>
              <input className="input" readOnly value={import.meta.env.VITE_FIREBASE_PROJECT_ID || 'Not configured'} />
            </label>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-xl font-black">Admin access</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Protected routes require the signed-in user document in Firestore `users` to contain `role: "admin"`.
          </p>
          <button type="button" onClick={refreshAdminProfile} disabled={saving} className="btn-primary mt-4">
            {saving ? 'Saving...' : 'Save current user as admin'}
          </button>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="text-xl font-black">Vercel deployment</h2>
        <div className="mt-4 grid gap-3 text-sm text-slate-600">
          <p><strong>Build command:</strong> npm run build</p>
          <p><strong>Output directory:</strong> dist</p>
          <p><strong>Environment variables:</strong> Add all VITE_FIREBASE_* keys in Vercel Project Settings.</p>
          <p><strong>Routing:</strong> vercel.json rewrites every route to index.html for React Router.</p>
        </div>
      </section>
    </div>
  );
}
