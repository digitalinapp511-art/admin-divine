import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Edit3,
  FolderTree,
  Image as ImageIcon,
  Loader2,
  Plus,
  Search,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { categoryService } from '../services/categoryService';
import { subcategoryService } from '../services/subcategoryService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatDate, validateImageFile } from '../utils/formatters';
import { safeMediaUrl, verifyFileMagicBytes } from '../utils/security';

const SubcategoriesPage = () => {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCatId = searchParams.get('categoryId') || '';

  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(initialCatId);
  const [subcategories, setSubcategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Create form
  const [formCategoryId, setFormCategoryId] = useState(initialCatId);
  const [newTitle, setNewTitle] = useState('');
  const [newImageFile, setNewImageFile] = useState(null);
  const [newImagePreview, setNewImagePreview] = useState('');
  const [creating, setCreating] = useState(false);

  // Edit modal
  const [editTarget, setEditTarget] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editImageFile, setEditImageFile] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const catRes = await categoryService.getAll();
      const catList = catRes.categories || [];
      setCategories(catList);

      const validSelected =
        selectedCategoryId && catList.some((c) => c._id === selectedCategoryId)
          ? selectedCategoryId
          : '';

      if (selectedCategoryId && !validSelected) {
        setSelectedCategoryId('');
        setSearchParams({});
      }

      if (catList.length > 0) {
        setFormCategoryId((prev) =>
          validSelected || (prev && catList.some((c) => c._id === prev) ? prev : catList[0]._id)
        );
      }

      if (validSelected) {
        const matchedCat = catList.find((c) => c._id === validSelected);
        const subRes = await subcategoryService.getByCategory(
          validSelected,
          matchedCat?.title || matchedCat?.name || ''
        );
        setSubcategories(subRes.subcategories || []);
      } else {
        const subRes = await subcategoryService.getAll(catList);
        setSubcategories(subRes.subcategories || []);
      }
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to fetch subcategories.'));
    } finally {
      setLoading(false);
    }
  }, [selectedCategoryId, setSearchParams, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    return () => {
      if (newImagePreview && newImagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(newImagePreview);
      }
    };
  }, [newImagePreview]);

  useEffect(() => {
    return () => {
      if (editImagePreview && editImagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(editImagePreview);
      }
    };
  }, [editImagePreview]);

  const closeEditModal = useCallback(() => {
    setEditTarget(null);
    setEditTitle('');
    setEditCategoryId('');
    setEditImageFile(null);
    setEditImagePreview((prev) => {
      if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return '';
    });
  }, []);

  useEffect(() => {
    if (!editTarget) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !savingEdit) closeEditModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editTarget, savingEdit, closeEditModal]);

  const handleCategoryFilterChange = (val) => {
    setSelectedCategoryId(val);
    if (val) {
      setSearchParams({ categoryId: val });
      setFormCategoryId(val);
    } else {
      setSearchParams({});
    }
  };

  const filtered = subcategories.filter((sub) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      (sub.title || '').toLowerCase().includes(q) ||
      (sub.categoryName || '').toLowerCase().includes(q)
    );
  });

  const handleSelectNewImage = async (file) => {
    const err = validateImageFile(file);
    if (err) {
      toast.error(err);
      return;
    }
    const sigErr = await verifyFileMagicBytes(file, 'image');
    if (sigErr) {
      toast.error(sigErr);
      return;
    }
    if (newImagePreview && newImagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(newImagePreview);
    }
    setNewImageFile(file);
    setNewImagePreview(URL.createObjectURL(file));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!formCategoryId) {
      toast.warning('Please select a main category first.');
      return;
    }
    if (!trimmed) {
      toast.warning('Please enter a subcategory title.');
      return;
    }
    if (!newImageFile) {
      toast.warning('Please upload a subcategory image.');
      return;
    }

    setCreating(true);
    try {
      const formData = new FormData();
      formData.append('title', trimmed);
      formData.append('categoryId', formCategoryId);
      formData.append('image', newImageFile);
      await subcategoryService.create(formData);
      toast.success(`Subcategory "${trimmed}" created.`);
      setNewTitle('');
      setNewImageFile(null);
      if (newImagePreview && newImagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(newImagePreview);
      }
      setNewImagePreview('');
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create subcategory.'));
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = (sub) => {
    setEditTarget(sub);
    setEditTitle(sub.title || '');
    setEditCategoryId(sub.categoryId || categories[0]?._id || '');
    setEditImageFile(null);
    setEditImagePreview(safeMediaUrl(sub.imageUrl || sub.image?.url || ''));
  };

  const handleSelectEditImage = async (file) => {
    const err = validateImageFile(file);
    if (err) {
      toast.error(err);
      return;
    }
    const sigErr = await verifyFileMagicBytes(file, 'image');
    if (sigErr) {
      toast.error(sigErr);
      return;
    }
    if (editImagePreview && editImagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(editImagePreview);
    }
    setEditImageFile(file);
    setEditImagePreview(URL.createObjectURL(file));
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTarget) return;
    const trimmed = editTitle.trim();
    if (!trimmed) {
      toast.warning('Subcategory title cannot be empty.');
      return;
    }

    setSavingEdit(true);
    try {
      const formData = new FormData();
      formData.append('title', trimmed);
      if (editCategoryId) {
        formData.append('categoryId', editCategoryId);
      }
      if (editImageFile) {
        formData.append('image', editImageFile);
      }
      await subcategoryService.update(editTarget._id, formData);
      toast.success(`Subcategory "${trimmed}" updated.`);
      closeEditModal();
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update subcategory.'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await subcategoryService.remove(deleteTarget._id);
      toast.success(`Subcategory "${deleteTarget.title}" deleted.`);
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete subcategory.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header, Filter & Create Form */}
      <div className="divine-card space-y-5 p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-white">Subcategories</h2>
            <p className="text-xs text-[#C8B6D8]/75">
              {subcategories.length} {subcategories.length === 1 ? 'subcategory' : 'subcategories'} linked to main categories
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <select
              value={selectedCategoryId}
              onChange={(e) => handleCategoryFilterChange(e.target.value)}
              className="divine-select sm:w-52"
              aria-label="Filter by main category"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.title || cat.name}
                </option>
              ))}
            </select>

            <div className="relative sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#C8B6D8]/60" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search subcategories..."
                className="divine-input pl-10"
              />
            </div>
          </div>
        </div>

        {categories.length === 0 && !loading ? (
          <div className="rounded-xl border border-[#E9A832]/25 bg-[#1A0B26]/65 p-4 text-xs text-[#FEDB7A]">
            No main categories found yet. Please{' '}
            <Link to="/categories" className="underline">
              create a main category
            </Link>{' '}
            first before adding subcategories.
          </div>
        ) : (
          <form
            onSubmit={handleCreate}
            className="grid grid-cols-1 items-center gap-3 rounded-2xl border border-[#E9A832]/15 bg-[#1A0B26]/55 p-4 lg:grid-cols-12"
          >
            <div className="lg:col-span-3">
              <select
                value={formCategoryId}
                onChange={(e) => setFormCategoryId(e.target.value)}
                className="divine-select"
                required
              >
                <option value="">Select Main Category *</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.title || cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-4">
              <input
                type="text"
                maxLength={100}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Subcategory title (e.g., Shiv Mantra)"
                className="divine-input"
                required
              />
            </div>

            <div className="flex items-center gap-3 lg:col-span-3">
              {newImagePreview ? (
                <img
                  src={newImagePreview}
                  alt="Preview"
                  className="h-11 w-11 shrink-0 rounded-xl border border-[#E9A832]/30 object-cover"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E9A832]/20 bg-[#311646]/60 text-[#C8B6D8]/60">
                  <ImageIcon className="h-5 w-5" />
                </div>
              )}

              <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#E9A832]/35 bg-[#1A0B26]/80 px-3 py-2.5 text-xs font-medium text-[#FEDB7A] transition hover:border-[#E9A832]/65">
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleSelectNewImage(file);
                    e.target.value = '';
                  }}
                />
                <UploadCloud className="h-4 w-4 shrink-0" />
                <span className="truncate">
                  {newImageFile ? newImageFile.name : 'Upload Image *'}
                </span>
              </label>
            </div>

            <div className="lg:col-span-2">
              <button type="submit" disabled={creating} className="btn-gold w-full">
                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Add
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Subcategories Table */}
      {loading ? (
        <LoadingSpinner label="Loading subcategories..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FolderTree}
          title="No subcategories found"
          description={
            selectedCategoryId
              ? 'This category does not have any subcategories yet. Add one above.'
              : 'Create a subcategory under any main category above.'
          }
        />
      ) : (
        <div className="divine-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E9A832]/15 bg-[#1A0B26]/65 text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                  <th className="px-5 py-3.5">Image</th>
                  <th className="px-5 py-3.5">Subcategory Title</th>
                  <th className="px-5 py-3.5">Main Category</th>
                  <th className="px-5 py-3.5">Created Date</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((sub) => {
                  const safeImg = safeMediaUrl(sub.imageUrl || '');
                  return (
                    <tr key={sub._id} className="transition-colors hover:bg-white/[0.03]">
                      <td className="px-5 py-3.5">
                        {safeImg ? (
                          <img
                            src={safeImg}
                            alt={sub.title}
                            className="h-12 w-12 rounded-xl border border-[#E9A832]/25 object-cover bg-[#1A0B26]"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E9A832]/25 bg-[#311646]">
                            <FolderTree className="h-5 w-5 text-[#FEDB7A]" />
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-white">{sub.title}</p>
                      </td>

                      <td className="px-5 py-3.5">
                        <span className="inline-flex rounded-lg border border-[#E9A832]/20 bg-[#1A0B26]/75 px-2.5 py-1 text-xs font-medium text-[#FEDB7A]">
                          {sub.categoryName || 'Main Category'}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-xs text-[#C8B6D8]">
                        {formatDate(sub.createdAt)}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(sub)}
                            className="rounded-lg border border-white/10 bg-white/5 p-2 text-[#C8B6D8] transition hover:border-[#E9A832]/40 hover:text-[#FEDB7A]"
                            title="Edit subcategory"
                            aria-label={`Edit ${sub.title}`}
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(sub)}
                            className="rounded-lg border border-rose-400/20 bg-rose-500/10 p-2 text-rose-300 transition hover:border-rose-400/50 hover:bg-rose-500/20"
                            title="Delete subcategory"
                            aria-label={`Delete ${sub.title}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget && !savingEdit) closeEditModal();
          }}
        >
          <div className="divine-card animate-fade-in-up w-full max-w-md border-[#E9A832]/30 p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-lg font-bold text-white">Edit Subcategory</h3>
              <button
                type="button"
                onClick={closeEditModal}
                disabled={savingEdit}
                className="rounded-lg p-1.5 text-[#C8B6D8] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                  Main Category
                </label>
                <select
                  value={editCategoryId}
                  onChange={(e) => setEditCategoryId(e.target.value)}
                  className="divine-select"
                  required
                >
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.title || cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                  Subcategory Title <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  maxLength={100}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="divine-input"
                  required
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                  Subcategory Image (optional)
                </label>
                <div className="flex items-center gap-3">
                  {editImagePreview ? (
                    <img
                      src={editImagePreview}
                      alt="Subcategory preview"
                      className="h-16 w-16 rounded-xl border border-[#E9A832]/30 object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-[#E9A832]/20 bg-[#1A0B26]">
                      <ImageIcon className="h-6 w-6 text-[#C8B6D8]/50" />
                    </div>
                  )}

                  <label className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#E9A832]/35 bg-[#1A0B26]/80 px-3 py-3 text-xs font-medium text-[#FEDB7A] hover:border-[#E9A832]/65">
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleSelectEditImage(file);
                        e.target.value = '';
                      }}
                    />
                    <UploadCloud className="h-4 w-4" />
                    <span className="truncate">
                      {editImageFile ? editImageFile.name : 'Replace Image'}
                    </span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={savingEdit}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={savingEdit} className="btn-gold">
                  {savingEdit && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Subcategory"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete Subcategory"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default SubcategoriesPage;
