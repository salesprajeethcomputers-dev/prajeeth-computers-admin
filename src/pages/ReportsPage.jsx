import { AlertTriangle, IndianRupee, Package, ShoppingCart, Users } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import StatCard from '../components/StatCard.jsx';
import { useCollection } from '../hooks/useCollection.js';
import { lowStockLimit } from '../utils/constants.js';
import { formatCurrency, getOrderTotal, getProductStock } from '../utils/formatters.js';

const colors = ['#2563eb', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6', '#0ea5e9'];

export default function ReportsPage() {
  const { items: products, loading: productsLoading } = useCollection('products', { orderBy: 'createdAt' });
  const { items: orders, loading: ordersLoading } = useCollection('orders', { orderBy: 'createdAt' });
  const { items: users, loading: usersLoading } = useCollection('users', { orderBy: 'createdAt' });
  const loading = productsLoading || ordersLoading || usersLoading;

  if (loading) return <LoadingSpinner label="Loading reports..." />;

  const totalSales = orders.reduce((sum, order) => sum + getOrderTotal(order), 0);
  const inventoryValue = products.reduce((sum, product) => sum + getProductStock(product) * Number(product.discountPrice || product.price || 0), 0);
  const lowStock = products.filter((product) => getProductStock(product) <= lowStockLimit);
  const categoryData = Object.values(
    products.reduce((acc, product) => {
      const category = product.category || 'Other';
      acc[category] ||= { name: category, value: 0 };
      acc[category].value += getProductStock(product);
      return acc;
    }, {}),
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon={IndianRupee} label="Total Sales" value={formatCurrency(totalSales)} />
        <StatCard icon={ShoppingCart} label="Orders" value={orders.length} tone="green" />
        <StatCard icon={Package} label="Inventory Value" value={formatCurrency(inventoryValue)} />
        <StatCard icon={AlertTriangle} label="Low Stock" value={lowStock.length} tone="amber" />
        <StatCard icon={Users} label="Customers" value={users.filter((user) => user.role !== 'admin').length} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="card p-5">
          <h1 className="text-2xl font-black">Sales tracking</h1>
          <div className="mt-5 grid gap-3">
            <Metric label="Average order value" value={formatCurrency(orders.length ? totalSales / orders.length : 0)} />
            <Metric label="Delivered orders" value={orders.filter((order) => order.status === 'Delivered').length} />
            <Metric label="Pending orders" value={orders.filter((order) => (order.status || 'Pending') === 'Pending').length} />
          </div>
        </section>

        <section className="card p-5">
          <h2 className="mb-4 text-xl font-black">Stock by category</h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie dataKey="value" data={categoryData} outerRadius={110} label>
                  {categoryData.map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-md bg-slate-50 p-4">
      <p className="text-sm font-bold text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-black">{value}</p>
    </div>
  );
}
