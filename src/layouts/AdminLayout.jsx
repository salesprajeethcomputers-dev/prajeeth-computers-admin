import {
  BarChart3,
  Boxes,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { SHOP_NAME } from '../utils/constants.js';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const routeTitles = {
  '/dashboard': 'Dashboard',
  '/products': 'Products',
  '/products/add': 'Add product',
  '/orders': 'Orders',
  '/customers': 'Customers',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { profile, logout } = useAuth();
  const location = useLocation();
  const title = location.pathname.startsWith('/products/edit') ? 'Edit product' : routeTitles[location.pathname] || 'Admin';

  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 bg-slate-950 p-5 text-white lg:block">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-slate-950/50" aria-label="Close sidebar" onClick={() => setSidebarOpen(false)} />
          <aside className="relative h-full w-72 bg-slate-950 p-5 text-white">
            <button type="button" className="absolute right-3 top-3 rounded-md p-2 text-slate-300" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar">
              <X />
            </button>
            <SidebarContent onNavigate={() => setSidebarOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button type="button" className="rounded-md p-2 text-slate-600 lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open sidebar">
                <Menu />
              </button>
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-brand-600">Admin dashboard</p>
                <h1 className="text-xl font-black text-slate-950">{title}</h1>
              </div>
            </div>

            <div className="relative">
              <button type="button" onClick={() => setProfileOpen((value) => !value)} className="flex items-center gap-3 rounded-md border border-slate-200 bg-white px-3 py-2">
                <div className="grid h-9 w-9 place-items-center rounded-md bg-brand-600 text-sm font-black text-white">
                  {(profile?.name || profile?.email || 'A').charAt(0).toUpperCase()}
                </div>
                <div className="hidden text-left sm:block">
                  <p className="text-sm font-black">{profile?.name || 'Admin'}</p>
                  <p className="text-xs text-slate-500">{profile?.email}</p>
                </div>
                <ChevronDown size={16} />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-lg border border-slate-200 bg-white p-2 shadow-soft">
                  <button type="button" onClick={logout} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50">
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function SidebarContent({ onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <div className="mb-8 flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-md bg-brand-600 font-black text-white">PC</div>
        <div>
          <p className="text-sm font-black tracking-wide">{SHOP_NAME}</p>
          <p className="text-xs text-slate-400">Owner console</p>
        </div>
      </div>

      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) => `${isActive ? 'bg-white/10 text-white' : ''} sidebar-link`}
            >
              <Icon size={18} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto rounded-lg border border-white/10 bg-white/5 p-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-black">
          <Boxes size={18} />
          Live inventory
        </div>
        <p className="text-xs leading-5 text-slate-400">Product and stock changes write directly to the shared Firebase backend.</p>
      </div>
    </div>
  );
}
