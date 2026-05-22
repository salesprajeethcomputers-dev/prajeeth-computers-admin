import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import EmptyState from '../components/EmptyState.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import Pagination from '../components/Pagination.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useCollection } from '../hooks/useCollection.js';
import { usePagination } from '../hooks/usePagination.js';
import { updateOrderStatus } from '../services/orderService.js';
import { orderStatuses } from '../utils/constants.js';
import { formatCurrency, formatDate, getOrderTotal } from '../utils/formatters.js';

export default function OrdersPage() {
  const { items: orders, loading, error } = useCollection('orders', { orderBy: 'createdAt' });
  const { showToast } = useToast();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return orders.filter((order) => {
      const products = order.items?.map((item) => item.name).join(' ') || '';
      return [order.id, order.customer?.name, order.customerName, products, order.status, order.payment?.status].join(' ').toLowerCase().includes(term);
    });
  }, [orders, search]);

  const { page, pageCount, paginated, setPage } = usePagination(filtered, 10);

  async function handleStatus(orderId, status) {
    try {
      await updateOrderStatus(orderId, status);
      showToast('Order status updated.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  if (loading) return <LoadingSpinner label="Loading orders..." />;

  return (
    <div className="space-y-6">
      {error && <p className="rounded-md bg-rose-50 p-3 text-sm font-bold text-rose-700">{error}</p>}
      <section className="card p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-brand-600">Orders Management</p>
            <h1 className="text-2xl font-black">All customer orders</h1>
          </div>
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input className="input pl-10" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search orders..." />
          </div>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1060px] text-sm">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Products</th>
                <th className="px-4 py-3">Total Amount</th>
                <th className="px-4 py-3">Payment Status</th>
                <th className="px-4 py-3">Order Status</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((order) => (
                <tr key={order.id} className="border-t border-slate-100 align-top">
                  <td className="px-4 py-3">
                    <p className="font-black">{order.id}</p>
                    <p className="text-xs text-slate-500">{formatDate(order.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold">{order.customer?.name || order.customerName || 'Customer'}</p>
                    <p className="text-xs text-slate-500">{order.customer?.phone || order.phone || '-'}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="space-y-1">
                      {(order.items || []).map((item) => (
                        <p key={item.productId || item.name}>{item.name} x {item.quantity}</p>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-black">{formatCurrency(getOrderTotal(order))}</td>
                  <td className="px-4 py-3">{order.payment?.status || order.paymentStatus || 'Pending'}</td>
                  <td className="px-4 py-3">
                    <select className="input min-w-40" value={order.status || order.orderStatus || 'Pending'} onChange={(event) => handleStatus(order.id, event.target.value)}>
                      {orderStatuses.map((status) => <option key={status}>{status}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {!paginated.length && <tr><td colSpan="6"><EmptyState title="No orders found" /></td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
      </section>
    </div>
  );
}
