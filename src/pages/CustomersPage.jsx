import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import EmptyState from '../components/EmptyState.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import Pagination from '../components/Pagination.jsx';
import { useCollection } from '../hooks/useCollection.js';
import { usePagination } from '../hooks/usePagination.js';
import { formatCurrency, formatDate, getOrderTotal } from '../utils/formatters.js';

export default function CustomersPage() {
  const { items: users, loading: usersLoading, error: usersError } = useCollection('users', { orderBy: 'createdAt' });
  const { items: orders, loading: ordersLoading, error: ordersError } = useCollection('orders', { orderBy: 'createdAt' });
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const loading = usersLoading || ordersLoading;

  const customers = useMemo(() => {
    return users
      .filter((user) => user.role !== 'admin')
      .map((user) => {
        const customerOrders = orders.filter((order) => order.userId === (user.uid || user.id) || order.customer?.email === user.email);
        return {
          ...user,
          totalOrders: customerOrders.length,
          totalSpent: customerOrders.reduce((sum, order) => sum + getOrderTotal(order), 0),
          orders: customerOrders,
        };
      });
  }, [users, orders]);

  const filtered = customers.filter((customer) => [customer.name, customer.email, customer.phone].join(' ').toLowerCase().includes(search.toLowerCase()));
  const { page, pageCount, paginated, setPage } = usePagination(filtered, 10);
  const selectedCustomer = selected || filtered[0];

  if (loading) return <LoadingSpinner label="Loading customers..." />;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
      {(usersError || ordersError) && <p className="rounded-md bg-rose-50 p-3 text-sm font-bold text-rose-700 xl:col-span-2">{usersError || ordersError}</p>}
      <section className="card overflow-hidden">
        <div className="border-b border-slate-200 p-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-brand-600">Customers</p>
              <h1 className="text-2xl font-black">Customer list</h1>
            </div>
            <div className="relative w-full md:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input className="input pl-10" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search customers..." />
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">Customer name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Total orders</th>
                <th className="px-4 py-3">Spent</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((customer) => (
                <tr key={customer.uid || customer.id} className="cursor-pointer border-t border-slate-100 hover:bg-slate-50" onClick={() => setSelected(customer)}>
                  <td className="px-4 py-3 font-black">{customer.name || 'Customer'}</td>
                  <td className="px-4 py-3">{customer.email}</td>
                  <td className="px-4 py-3">{customer.phone || '-'}</td>
                  <td className="px-4 py-3">{customer.totalOrders}</td>
                  <td className="px-4 py-3 font-bold">{formatCurrency(customer.totalSpent)}</td>
                </tr>
              ))}
              {!paginated.length && <tr><td colSpan="5"><EmptyState title="No customers found" /></td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
      </section>

      <aside className="card h-fit p-5">
        <h2 className="text-xl font-black">Purchase history</h2>
        {selectedCustomer ? (
          <div className="mt-4 space-y-3">
            <div className="rounded-md bg-brand-50 p-3">
              <p className="font-black text-brand-900">{selectedCustomer.name || 'Customer'}</p>
              <p className="text-sm text-brand-700">{selectedCustomer.email}</p>
            </div>
            {selectedCustomer.orders.map((order) => (
              <div key={order.id} className="rounded-md border border-slate-200 p-3">
                <p className="font-black">{order.id}</p>
                <p className="text-sm text-slate-500">{formatDate(order.createdAt)} · {order.status || 'Pending'}</p>
                <p className="mt-2 font-black">{formatCurrency(getOrderTotal(order))}</p>
              </div>
            ))}
            {!selectedCustomer.orders.length && <p className="text-sm text-slate-500">No purchase history yet.</p>}
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">Select a customer to view purchase history.</p>
        )}
      </aside>
    </div>
  );
}
