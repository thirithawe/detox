import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Power, X } from 'lucide-react';
import { categoryService } from '../../services/categoryService';
import { extractErrorMessage } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import type { CategoryDto, CategoryRequest } from '../../types';

export function ManageCategoriesPage() {
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<CategoryRequest>({ name: '', description: '', isActive: true });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadCategories = async () => {
    setLoading(true);
    try {
      setCategories(await categoryService.getAllCategories());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm({ name: '', description: '', isActive: true });
    setError('');
    setModalOpen(true);
  };

  const openEdit = (cat: CategoryDto) => {
    setEditingId(cat.id);
    setForm({ name: cat.name, description: cat.description || '', isActive: cat.isActive });
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (editingId) {
        await categoryService.updateCategory(editingId, form);
      } else {
        await categoryService.createCategory(form);
      }
      setModalOpen(false);
      await loadCategories();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: number) => {
    await categoryService.toggleCategory(id);
    await loadCategories();
  };

  if (loading) return <LoadingSpinner label="Loading categories..." />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-serif font-bold text-[#183B2B]">Categories</h2>
          <p className="text-xs text-[#183B2B]/70 mt-0.5">Organize detox blends into clear flavor groups.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1B5E3B] text-white text-xs font-bold hover:bg-[#183B2B] transition"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#1B5E3B]/10 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#F8F7EF] text-xs font-bold text-[#183B2B]/75 border-b border-[#1B5E3B]/10">
              <th className="py-3.5 px-4">Name</th>
              <th className="py-3.5 px-4">Description</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1B5E3B]/10 text-xs">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-[#F8F7EF]/40">
                <td className="py-3.5 px-4 font-bold text-[#183B2B]">{c.name}</td>
                <td className="py-3.5 px-4 text-[#183B2B]/75 max-w-md">{c.description || '-'}</td>
                <td className="py-3.5 px-4">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-semibold ${
                      c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8F7EF] hover:bg-[#E9D85A]/40 font-semibold"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggle(c.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1B5E3B]/10 text-[#1B5E3B] hover:bg-[#1B5E3B] hover:text-white font-semibold transition"
                  >
                    <Power className="w-3.5 h-3.5" /> {c.isActive ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[#1B5E3B]/10">
              <h3 className="text-lg font-bold text-[#183B2B]">
                {editingId ? 'Edit Category' : 'New Category'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && <p className="mt-3 text-xs text-rose-600 font-semibold">{error}</p>}

            <form onSubmit={handleSave} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#1B5E3B]/20 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={form.description || ''}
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
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#1B5E3B] text-white text-xs font-bold hover:bg-[#183B2B] disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
