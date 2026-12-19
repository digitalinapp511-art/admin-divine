import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Edit3,
  FolderKanban,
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
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatDate, validateImageFile } from '../utils/formatters';
import { safeMediaUrl, verifyFileMagicBytes } from '../utils/security';

const CategoriesPage = () => {
  const { toast } = useToast();
  const createFileInputRef = useRef(null);

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Create form
  const [newTitle, setNewTitle] = useState('');
  const [newImageFile, setNewImageFile] = useState(null);
  const [newImagePreview, setNewImagePreview] = useState('');
  const [creating, setCreating] = useState(false);

  // Edit modal
  const [editTarget, setEditTarget] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editImageFile, setEditImageFile] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await categoryService.getAll();
      setCategories(res.categories || res.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to fetch categories.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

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

  const filtered = categories.filter((cat) => {
    if (!search.trim()) return true;
    const title = (cat.title || cat.name || '').toLowerCase();
    return title.includes(search.trim().toLowerCase());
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

  const handleAddCategory = async (e) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) {
      toast.warning('Please enter a category title.');
      return;
    }
    if (!newImageFile) {
      toast.warning('Please select a category image.');
      return;
    }

    setCreating(true);
    try {
      const formData = new FormData();
      formData.append('title', trimmed);
      formData.append('image', newImageFile);
      await categoryService.create(formData);
      toast.success(`Category "${trimmed}" added.`);
      setNewTitle('');
      setNewImageFile(null);
      if (createFileInputRef.current) createFileInputRef.current.value = '';
      if (newImagePreview && newImagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(newImagePreview);
      }
      setNewImagePreview('');
      loadCategories();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create category.'));
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = (cat) => {
    setEditTarget(cat);
    setEditTitle(cat.title || cat.name || '');
    setEditImageFile(null);
    setEditImagePreview(safeMediaUrl(cat.imageUrl || cat.image?.url || ''));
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
      toast.warning('Category title cannot be empty.');
      return;
    }

    setSavingEdit(true);
    try {
      const formData = new FormData();
      formData.append('title', trimmed);
      if (editImageFile) {
        formData.append('image', editImageFile);
      }
      await categoryService.update(editTarget._id, formData);
      toast.success(`Category "${trimmed}" updated.`);
      closeEditModal();
      loadCategories();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update category.'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await categoryService.remove(deleteTarget._id);
      toast.success(`Category "${deleteTarget.title || deleteTarget.name}" deleted.`);
      setDeleteTarget(null);
      loadCategories();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete category.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Add Category Form */}
      <div className="divine-card space-y-5 p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-white">Main Categories</h2>
            <p className="text-xs text-[#C8B6D8]/75">
              {categories.length} {categories.length === 1 ? 'category' : 'categories'} in Divine Bhakti
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#C8B6D8]/60" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              className="divine-input pl-10"
            />
          </div>
        </div>

        <form
          onSubmit={handleAddCategory}
          className="grid grid-cols-1 items-center gap-3 rounded-2xl border border-[#E9A832]/15 bg-[#1A0B26]/55 p-4 md:grid-cols-12"
        >
          <div className="md:col-span-5">
            <input
              type="text"
              maxLength={100}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Category title (e.g., Lord Shiva)"
              className="divine-input"
              required
            />
          </div>

          <div className="flex items-center gap-3 md:col-span-4">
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
                ref={createFileInputRef}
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

          <div className="md:col-span-3">
            <button type="submit" disabled={creating} className="btn-gold w-full">
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Add Category
            </button>
          </div>
        </form>
      </div>

      {/* Category Table */}
      {loading ? (
        <LoadingSpinner label="Loading categories..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No categories found"
          description="Create a main category with a title and cover image above."
        />
      ) : (
        <div className="divine-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-[#E9A832]/15 bg-[#1A0B26]/65 text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                  <th className="px-5 py-3.5">Image</th>
                  <th className="px-5 py-3.5">Category Title</th>
                  <th className="px-5 py-3.5">Created Date</th>
                  <th className="px-5 py-3.5">Subcategories</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((cat) => {
                  const imgUrl = safeMediaUrl(cat.imageUrl || cat.image?.url || '');
                  const title = cat.title || cat.name;
                  return (
                    <tr key={cat._id} className="transition-colors hover:bg-white/[0.03]">
                      <td className="px-5 py-3.5">
                        {imgUrl ? (
                          <img
                            src={imgUrl}
                            alt={title}
                            className="h-12 w-12 rounded-xl border border-[#E9A832]/25 object-cover bg-[#1A0B26]"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E9A832]/25 bg-[#311646]">
                            <FolderKanban className="h-5 w-5 text-[#FEDB7A]" />
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-white">{title}</p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#C8B6D8]/55">{cat._id}</p>
                      </td>

                      <td className="px-5 py-3.5 text-xs text-[#C8B6D8]">
                        {formatDate(cat.createdAt)}
                      </td>

                      <td className="px-5 py-3.5">
                        <Link
                          to={`/subcategories?categoryId=${encodeURIComponent(cat._id)}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9A832]/25 bg-[#E9A832]/10 px-3 py-1.5 text-xs font-medium text-[#FEDB7A] transition hover:bg-[#E9A832]/20"
                        >
                          Manage Subcategories
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(cat)}
                            className="rounded-lg border border-white/10 bg-white/5 p-2 text-[#C8B6D8] transition hover:border-[#E9A832]/40 hover:text-[#FEDB7A]"
                            title="Edit category"
                            aria-label={`Edit ${title}`}
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(cat)}
                            className="rounded-lg border border-rose-400/20 bg-rose-500/10 p-2 text-rose-300 transition hover:border-rose-400/50 hover:bg-rose-500/20"
                            title="Delete category"
                            aria-label={`Delete ${title}`}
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
              <h3 className="text-lg font-bold text-white">Edit Category</h3>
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
                  Category Title <span className="text-rose-400">*</span>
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
                  Category Image (optional)
                </label>
                <div className="flex items-center gap-3">
                  {editImagePreview ? (
                    <img
                      src={editImagePreview}
                      alt="Category preview"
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
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteTarget?.title || deleteTarget?.name}"?`}
        confirmLabel="Delete Category"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default CategoriesPage;
