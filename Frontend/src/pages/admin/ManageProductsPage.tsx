import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Power, X, Upload, Trash2 } from 'lucide-react';
import { productService } from '../../services/productService';
import { categoryService } from '../../services/categoryService';
import { formatCurrency, extractErrorMessage } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ProductThumbnail } from '../../components/common/ProductThumbnail';
import type { CategoryDto, ProductDto } from '../../types';

interface ProductFormState {
  categoryId: string | number;
  name: string;
  description: string;
  price: string | number;
  stock: string | number;
  imageUrl: string;
  isActive: boolean;
}

const INITIAL_FORM: ProductFormState = {
  categoryId: '',
  name: '',
  description: '',
  price: '',
  stock: '',
  imageUrl: '',
  isActive: true,
};

export function ManageProductsPage() {
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductFormState>(INITIAL_FORM);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [rowUploadingId, setRowUploadingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [prods, cats] = await Promise.all([
        productService.getAllProducts(),
        categoryService.getAllCategories(),
      ]);
      setProducts(prods);
      setCategories(cats);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...INITIAL_FORM, categoryId: categories[0]?.id || '' });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (p: ProductDto) => {
    setEditingId(p.id);
    setForm({
      categoryId: p.categoryId,
      name: p.name,
      description: p.description || '',
      price: p.price,
      stock: p.stock,
      imageUrl: p.imageUrl || '',
      isActive: p.isActive,
    });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        categoryId: Number(form.categoryId),
        price: Number(form.price),
        stock: Number(form.stock),
      };
      if (editingId) {
        await productService.updateProduct(editingId, payload);
      } else {
        await productService.createProduct(payload);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: number) => {
    await productService.toggleProduct(id);
    await loadData();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError('');
    try {
      const url = await productService.uploadProductImage(file);
      setForm((prev) => ({ ...prev, imageUrl: url }));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to upload product image.'));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleQuickRowImageUpload = async (
    product: ProductDto,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRowUploadingId(product.id);
    setError('');
    try {
      const url = await productService.uploadProductImage(file);
      await productService.updateProduct(product.id, {
        categoryId: product.categoryId,
        name: product.name,
        description: product.description || '',
        price: product.price,
        stock: product.stock,
        imageUrl: url,
        isActive: product.isActive,
      });
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to upload product image.'));
    } finally {
      setRowUploadingId(null);
    }
  };

  if (loading) return <LoadingSpinner label="Loading products..." />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-serif font-bold text-[#183B2B]">Products &amp; Stock</h2>
          <p className="text-xs text-[#183B2B]/70 mt-0.5">Add, edit, or adjust detox water stock levels.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B5E3B] text-white text-xs font-bold hover:bg-[#183B2B] transition shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {error && !modalOpen && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#1B5E3B]/10 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8F7EF] text-xs font-bold text-[#183B2B]/75 border-b border-[#1B5E3B]/10">
              <th className="py-3.5 px-4">Product</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Price</th>
              <th className="py-3.5 px-4">Stock</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1B5E3B]/10 text-xs">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-[#F8F7EF]/40">
                <td className="py-3 px-4 font-bold text-[#183B2B]">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl overflow-hidden border border-[#1B5E3B]/15 shrink-0">
                      <ProductThumbnail src={p.imageUrl} alt={p.name} variant="table" />
                    </div>
                    <span>{p.name}</span>
                  </div>
                </td>
                <td className="py-3.5 px-4">{p.categoryName}</td>
                <td className="py-3.5 px-4 font-bold text-[#1B5E3B]">{formatCurrency(p.price)}</td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold ${
                      p.stock <= 10 ? 'bg-amber-100 text-amber-800' : 'bg-[#78B96D]/20 text-[#1B5E3B]'
                    }`}
                  >
                    {p.stock}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-semibold ${
                      p.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {p.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                  <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#E9D85A]/50 hover:bg-[#E9D85A] text-[#183B2B] font-semibold cursor-pointer transition">
                    <Upload className="w-3.5 h-3.5" />
                    {rowUploadingId === p.id ? 'Uploading...' : 'Photo'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) => handleQuickRowImageUpload(p, e)}
                      disabled={rowUploadingId === p.id}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8F7EF] hover:bg-[#E9D85A]/40 font-semibold"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggle(p.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1B5E3B]/10 text-[#1B5E3B] hover:bg-[#1B5E3B] hover:text-white font-semibold transition"
                  >
                    <Power className="w-3.5 h-3.5" /> {p.isActive ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#1B5E3B]/10">
              <h3 className="text-lg font-bold text-[#183B2B]">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && <p className="mt-3 text-xs text-rose-600 font-semibold">{error}</p>}

            <form onSubmit={handleSave} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <select
                  required
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#1B5E3B]/20 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#1B5E3B]/20 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#1B5E3B]/20 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Stock</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#1B5E3B]/20 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Product Image</label>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border border-[#1B5E3B]/20 shrink-0 bg-[#F8F7EF]">
                    <ProductThumbnail src={form.imageUrl} alt={form.name} variant="table" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1B5E3B] text-white text-xs font-bold cursor-pointer hover:opacity-90 transition">
                        <Upload className="w-3.5 h-3.5" />
                        {uploadingImage ? 'Uploading...' : 'Upload Image'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={handleImageUpload}
                          disabled={uploadingImage}
                          className="hidden"
                        />
                      </label>
                      {form.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, imageUrl: '' }))}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold hover:bg-rose-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Clear
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={form.imageUrl}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                      placeholder="Or paste image URL (/uploads/products/... or https://...)"
                      className="w-full px-3 py-1.5 rounded-xl border border-[#1B5E3B]/20 text-xs"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#1B5E3B]/20 text-sm"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold border border-[#1B5E3B]/20"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="px-5 py-2 rounded-xl bg-[#1B5E3B] text-white text-xs font-bold hover:bg-[#183B2B] disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
