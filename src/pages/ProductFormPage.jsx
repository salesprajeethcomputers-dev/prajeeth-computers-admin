import { ArrowLeft, ImagePlus, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { createProduct, getProduct, updateProduct, uploadProductImage } from '../services/productService.js';
import { categories } from '../utils/constants.js';
import { getProductStock } from '../utils/formatters.js';

const emptyForm = {
  name: '',
  brand: '',
  category: categories[0],
  price: '',
  discountPrice: '',
  stock: '',
  description: '',
  specifications: '',
  featured: false,
  imageUrl: '',
};

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (!id) return undefined;
    let active = true;
    getProduct(id)
      .then((product) => {
        if (!active || !product) return;
        setForm({
          name: product.name || '',
          brand: product.brand || '',
          category: product.category || categories[0],
          price: product.price || '',
          discountPrice: product.discountPrice || '',
          stock: getProductStock(product),
          description: product.description || '',
          specifications: product.specifications || '',
          featured: Boolean(product.featured),
          imageUrl: product.imageUrl || product.images?.[0] || '',
        });
      })
      .catch((error) => showToast(error.message, 'error'))
      .finally(() => setLoading(false));
    return () => {
      active = false;
    };
  }, [id, showToast]);

  async function handleImageUpload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadProgress(0);
    try {
      const imageUrl = await uploadProductImage(file, setUploadProgress);
      setForm((current) => ({ ...current, imageUrl }));
      showToast('Image uploaded successfully.');
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    try {
      if (isEdit) {
        await updateProduct(id, form);
        showToast('Product updated.');
      } else {
        await createProduct(form);
        showToast('Product added.');
      }
      navigate('/products');
    } catch (error) {
      showToast(error.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingSpinner label="Loading product..." />;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link to="/products" className="mb-2 inline-flex items-center gap-2 text-sm font-bold text-brand-700">
            <ArrowLeft size={16} />
            Back to products
          </Link>
          <h1 className="text-2xl font-black">{isEdit ? 'Edit product' : 'Add product'}</h1>
        </div>
        <button type="submit" className="btn-primary" disabled={saving || uploading}>
          <Save size={18} />
          {saving ? 'Saving...' : 'Save product'}
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <section className="card p-5">
          <h2 className="mb-4 text-xl font-black">Product details</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Product Name" value={form.name} onChange={(value) => setForm({ ...form, name: value })} />
            <Field label="Brand" value={form.brand} onChange={(value) => setForm({ ...form, brand: value })} />
            <label>
              <span className="label">Category</span>
              <select className="input" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
            <Field label="Quantity / Stock" type="number" value={form.stock} onChange={(value) => setForm({ ...form, stock: value })} />
            <Field label="Price" type="number" value={form.price} onChange={(value) => setForm({ ...form, price: value })} />
            <Field label="Discount Price" type="number" required={false} value={form.discountPrice} onChange={(value) => setForm({ ...form, discountPrice: value })} />
            <label className="md:col-span-2">
              <span className="label">Description</span>
              <textarea className="input" rows="4" required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
            </label>
            <label className="md:col-span-2">
              <span className="label">Specifications</span>
              <textarea className="input" rows="5" required value={form.specifications} onChange={(event) => setForm({ ...form, specifications: event.target.value })} />
            </label>
            <label className="flex items-center gap-3 rounded-md border border-slate-200 p-4 md:col-span-2">
              <input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} />
              <span className="font-bold">Featured Product Toggle</span>
            </label>
          </div>
        </section>

        <aside className="card h-fit p-5">
          <h2 className="mb-4 text-xl font-black">Product image</h2>
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            {form.imageUrl ? (
              <img src={form.imageUrl} alt="Product preview" className="aspect-square w-full object-cover" />
            ) : (
              <div className="grid aspect-square place-items-center text-center text-slate-500">
                <div>
                  <ImagePlus className="mx-auto mb-2 text-brand-600" size={34} />
                  <p className="text-sm font-bold">Image preview</p>
                </div>
              </div>
            )}
          </div>
          <label className="mt-4 block">
            <span className="label">Upload product image</span>
            <input className="input" type="file" accept="image/*" onChange={handleImageUpload} />
          </label>
          {uploading && (
            <div className="mt-4">
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full bg-brand-600 transition-all" style={{ width: `${uploadProgress}%` }} />
              </div>
              <p className="mt-2 text-sm font-bold text-brand-700">{uploadProgress}% uploaded</p>
            </div>
          )}
        </aside>
      </div>
    </form>
  );
}

function Field({ label, value, onChange, type = 'text', required = true }) {
  return (
    <label>
      <span className="label">{label}</span>
      <input className="input" type={type} required={required} value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
