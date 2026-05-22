import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmModal from '../components/ConfirmModal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import Pagination from '../components/Pagination.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useCollection } from '../hooks/useCollection.js';
import { usePagination } from '../hooks/usePagination.js';
import { deleteProduct, updateProductStock } from '../services/productService.js';
import { categories, lowStockLimit } from '../utils/constants.js';
import { formatCurrency, getProductStock } from '../utils/formatters.js';

export default function ProductsPage() {
  const { items: products, loading, error } = useCollection('products', { orderBy: 'createdAt' });
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const term = search.toLowerCase();
    return products.filter((product) => {
      const matchesSearch = [product.name, product.brand, product.category].join(' ').toLowerCase().includes(term);
      const matchesCategory = category === 'All' || product.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  const { page, pageCount, paginated, setPage } = usePagination(filtered, 8);

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProduct(deleteTarget.id);
      showToast('Product deleted.');
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  }

  async function handleStockUpdate(product, stock) {
    try {
      await updateProductStock(product.id, stock);
      showToast('Stock updated.');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  if (loading) return <LoadingSpinner label="Loading products..." />;

  return (
    <div className="space-y-6">
      {error && <p className="rounded-md bg-rose-50 p-3 text-sm font-bold text-rose-700">{error}</p>}
      <section className="card p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-brand-600">Product Management</p>
            <h1 className="text-2xl font-black">Products</h1>
          </div>
          <Link to="/products/add" className="btn-primary">
            <Plus size={18} />
            Add product
          </Link>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-[1fr_240px]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input className="input pl-10" placeholder="Search products or brands..." value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <select className="input" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option>All</option>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead className="table-head">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((product) => {
                const stock = getProductStock(product);
                return (
                  <tr key={product.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={product.imageUrl || product.images?.[0] || 'https://placehold.co/96x96/e2e8f0/475569?text=PC'} alt={product.name} className="h-12 w-12 rounded-md object-cover" />
                        <div>
                          <p className="font-black">{product.name}</p>
                          <p className="text-xs text-slate-500">{product.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{product.category}</td>
                    <td className="px-4 py-3 font-bold">{formatCurrency(product.price)}</td>
                    <td className="px-4 py-3">{product.discountPrice ? formatCurrency(product.discountPrice) : '-'}</td>
                    <td className="px-4 py-3">
                      <input
                        className={`input w-24 ${stock === 0 ? 'border-rose-300 bg-rose-50' : stock <= lowStockLimit ? 'border-amber-300 bg-amber-50' : ''}`}
                        type="number"
                        min="0"
                        defaultValue={stock}
                        onBlur={(event) => Number(event.target.value) !== stock && handleStockUpdate(product, event.target.value)}
                      />
                    </td>
                    <td className="px-4 py-3">{product.featured ? 'Yes' : 'No'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Link to={`/products/edit/${product.id}`} className="rounded-md border border-slate-200 p-2 text-slate-700" aria-label="Edit product">
                          <Edit3 size={16} />
                        </Link>
                        <button type="button" className="rounded-md border border-slate-200 p-2 text-rose-600" onClick={() => setDeleteTarget(product)} aria-label="Delete product">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!paginated.length && <tr><td colSpan="7"><EmptyState title="No products found" /></td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
      </section>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete product?"
        message={`This will permanently delete ${deleteTarget?.name || 'this product'} from Firestore.`}
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
