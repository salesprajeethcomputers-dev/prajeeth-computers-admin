import { AlertTriangle, IndianRupee, Package, ShoppingCart } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import EmptyState from '../components/EmptyState.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import StatCard from '../components/StatCard.jsx';
import { useCollection } from '../hooks/useCollection.js';
import { lowStockLimit } from '../utils/constants.js';
import { formatCurrency, formatDate, getOrderTotal, getProductStock } from '../utils/formatters.js';

export default function DashboardPage() {
  const { items: products, loading: productsLoading, error: productsError } = useCollection('products', { orderBy: 'createdAt' });
  const { items: orders, loading: ordersLoading, error: ordersError } = useCollection('orders', { orderBy: 'createdAt' });
  const loading = productsLoading || ordersLoading;
  const totalSales = orders.reduce((sum, order) => sum + getOrderTotal(order), 0);
  const lowStock = products.filter((product) => getProductStock(product) <= lowStockLimit);
  const chartData = orders.slice(0, 10).reverse().map((order) => ({ name: formatDate(order.createdAt), sales: getOrderTotal(order) }));
  const topSelling = [...products].sort((a, b) => Number(b.sold || 0) - Number(a.sold || 0)).slice(0, 5);

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;

  return (
    <div className="space-y-6">
      {(productsError || ordersError) && <p className="rounded-md bg-rose-50 p-3 text-sm font-bold text-rose-700">{productsError || ordersError}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Package} label="Total Products" value={products.length} />
        <StatCard icon={ShoppingCart} label="Total Orders" value={orders.length} tone="green" />
        <StatCard icon={IndianRupee} label="Total Sales" value={formatCurrency(totalSales)} />
        <StatCard icon={AlertTriangle} label="Low Stock Products" value={lowStock.length} tone="amber" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
        <section className="card p-5">
          <h2 className="mb-4 text-xl font-black">Sales chart</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Bar dataKey="sales" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 text-xl font-black">Top selling products</h2>
          <div className="space-y-3">
            {topSelling.map((product) => (
              <div key={product.id} className="flex items-center justify-between rounded-md bg-slate-50 p-3">
                <div>
                  <p className="font-black">{product.name}</p>
                  <p className="text-xs text-slate-500">{product.brand}</p>
                </div>
                <span className="rounded-md bg-brand-50 px-2 py-1 text-sm font-black text-brand-700">{product.sold || 0}</span>
              </div>
            ))}
            {!topSelling.length && <EmptyState title="No sales data" message="Top sellers appear after orders are placed." />}
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="card overflow-hidden">
          <div className="border-b border-slate-200 p-5">
            <h2 className="text-xl font-black">Recent orders</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="table-head">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 6).map((order) => (
                  <tr key={order.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-bold">{order.id}</td>
                    <td className="px-4 py-3">{order.customer?.name || order.customerName || 'Customer'}</td>
                    <td className="px-4 py-3 font-black">{formatCurrency(getOrderTotal(order))}</td>
                    <td className="px-4 py-3">{order.status || order.orderStatus || 'Pending'}</td>
                  </tr>
                ))}
                {!orders.length && <tr><td colSpan="4"><EmptyState title="No orders yet" /></td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 text-xl font-black">Low stock alerts</h2>
          <div className="space-y-3">
            {lowStock.map((product) => (
              <div key={product.id} className="rounded-md border border-amber-200 bg-amber-50 p-3">
                <p className="font-black text-amber-900">{product.name}</p>
                <p className="text-sm text-amber-700">{getProductStock(product)} left in stock</p>
              </div>
            ))}
            {!lowStock.length && <p className="rounded-md bg-emerald-50 p-3 text-sm font-bold text-emerald-700">All products are above the low stock limit.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
