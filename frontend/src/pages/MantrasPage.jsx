import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Copy,
  Edit3,
  Eye,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import ConfirmModal from '../components/common/ConfirmModal';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { mantraService } from '../services/mantraService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/formatters';

const MantrasPage = () => {
  const { toast } = useToast();
  const detailRequestSeq = useRef(0);

  const [mantras, setMantras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Create form
  const [newTitle, setNewTitle] = useState('');
  const [newMantra, setNewMantra] = useState('');
  const [creating, setCreating] = useState(false);

  // View Modal
  const [viewTarget, setViewTarget] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Edit Modal
  const [editTarget, setEditTarget] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editMantra, setEditMantra] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete Confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadMantras = useCallback(async () => {
    setLoading(true);
    try {
      const res = await mantraService.getAll();
      setMantras(res.mantras || res.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to fetch mantras.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadMantras();
  }, [loadMantras]);

  useEffect(() => {
    if (!viewTarget && !editTarget) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (viewTarget) setViewTarget(null);
        if (editTarget && !savingEdit) setEditTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewTarget, editTarget, savingEdit]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newMantra.trim()) {
      toast.warning('Please enter both mantra title and full mantra text.');
      return;
    }

    setCreating(true);
    try {
      await mantraService.create({
        title: newTitle.trim(),
        mantra: newMantra.trim(),
      });
      toast.success(`Mantra "${newTitle.trim()}" added.`);
      setNewTitle('');
      setNewMantra('');
      loadMantras();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to add mantra.'));
    } finally {
      setCreating(false);
    }
  };

  const handleOpenView = async (item) => {
    const seq = ++detailRequestSeq.current;
    setViewTarget(item);
    setLoadingDetail(true);
    try {
      const res = await mantraService.getById(item._id);
      if (detailRequestSeq.current !== seq) return;
      setViewTarget(res.mantra || item);
    } catch (err) {
      if (detailRequestSeq.current !== seq) return;
      toast.error(extractErrorMessage(err, 'Failed to load full mantra text.'));
    } finally {
      if (detailRequestSeq.current === seq) {
        setLoadingDetail(false);
      }
    }
  };

  const handleOpenEdit = async (item) => {
    const seq = ++detailRequestSeq.current;
    setEditTarget(item);
    setEditTitle(item.title || '');
    setEditMantra(item.mantra || '');
    setLoadingDetail(true);
    try {
      const res = await mantraService.getById(item._id);
      if (detailRequestSeq.current !== seq) return;
      const detail = res.mantra || item;
      setEditTarget(detail);
      setEditTitle(detail.title || '');
      setEditMantra(detail.mantra || '');
    } catch (err) {
      if (detailRequestSeq.current !== seq) return;
      toast.error(extractErrorMessage(err, 'Failed to load mantra details.'));
    } finally {
      if (detailRequestSeq.current === seq) {
        setLoadingDetail(false);
      }
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editTarget) return;
    if (!editTitle.trim() || !editMantra.trim()) {
      toast.warning('Both title and full mantra text are required.');
      return;
    }

    setSavingEdit(true);
    try {
      await mantraService.update(editTarget._id, {
        title: editTitle.trim(),
        mantra: editMantra.trim(),
      });
      toast.success(`Mantra "${editTitle.trim()}" updated.`);
      setEditTarget(null);
      loadMantras();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update mantra.'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await mantraService.remove(deleteTarget._id);
      toast.success(`Mantra "${deleteTarget.title}" deleted.`);
      setDeleteTarget(null);
      loadMantras();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete mantra.'));
    } finally {
      setDeleting(false);
    }
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Mantra copied to clipboard!');
    } catch {
      toast.error('Unable to copy text.');
    }
  };

  const filtered = mantras.filter((m) => {
    if (!search.trim()) return true;
    return (m.title || '').toLowerCase().includes(search.trim().toLowerCase());
  });

  return (
    <div className="space-y-6">
      {/* Header + Add Mantra Form */}
      <div className="divine-card space-y-5 p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-white">Sacred Mantras</h2>
            <p className="text-xs text-[#C8B6D8]/75">
              {mantras.length} sacred {mantras.length === 1 ? 'mantra' : 'mantras'} available in Divine Bhakti
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#C8B6D8]/60" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search mantras..."
              className="divine-input pl-10"
            />
          </div>
        </div>

        <form
          onSubmit={handleCreate}
          className="space-y-4 rounded-2xl border border-[#E9A832]/15 bg-[#1A0B26]/55 p-5"
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-4">
              <label htmlFor="mantra-title" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                Mantra Title <span className="text-rose-400">*</span>
              </label>
              <input
                id="mantra-title"
                type="text"
                maxLength={140}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., महामृत्युंजय मंत्र"
                className="divine-input"
                required
              />
            </div>

            <div className="md:col-span-8">
              <label htmlFor="mantra-text" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                Full Mantra Text <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="mantra-text"
                rows={3}
                maxLength={5000}
                value={newMantra}
                onChange={(e) => setNewMantra(e.target.value)}
                placeholder="ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम्..."
                className="divine-input resize-y"
                required
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={creating} className="btn-gold">
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Add Mantra
            </button>
          </div>
        </form>
      </div>

      {/* Mantras List */}
      {loading ? (
        <LoadingSpinner label="Loading mantras..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No mantras found"
          description="Add a mantra with its title and full Sanskrit/Hindi verse above."
        />
      ) : (
        <div className="divine-card overflow-hidden">
          <div className="divide-y divide-white/5">
            {filtered.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-4 px-6 py-4 transition hover:bg-white/[0.03] sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E9A832]/25 bg-gradient-to-br from-[#3D1D56] to-[#1A0B26] text-[#FEDB7A]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-white">{item.title}</p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#C8B6D8]/60">
                      ID: {item._id}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenView(item)}
                    className="btn-secondary px-3 py-2 text-xs"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Read Mantra
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(item)}
                    className="rounded-lg border border-white/10 bg-white/5 p-2 text-[#C8B6D8] transition hover:border-[#E9A832]/40 hover:text-[#FEDB7A]"
                    title="Edit mantra"
                    aria-label={`Edit ${item.title}`}
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="rounded-lg border border-rose-400/20 bg-rose-500/10 p-2 text-rose-300 transition hover:border-rose-400/50 hover:bg-rose-500/20"
                    title="Delete mantra"
                    aria-label={`Delete ${item.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Read Mantra Modal */}
      {viewTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewTarget(null);
          }}
        >
          <div className="divine-card animate-fade-in-up w-full max-w-xl border-[#E9A832]/30 p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">{viewTarget.title}</h3>
                {viewTarget.createdAt && (
                  <p className="text-xs text-[#C8B6D8]/70">
                    Added {formatDate(viewTarget.createdAt)}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                className="rounded-lg p-1.5 text-[#C8B6D8] hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5">
              {loadingDetail ? (
                <LoadingSpinner label="Loading full mantra..." />
              ) : (
                <div className="rounded-2xl border border-[#E9A832]/25 bg-[#1A0B26]/85 p-5 text-base leading-relaxed text-[#FEDB7A] whitespace-pre-wrap">
                  {viewTarget.mantra || 'No mantra text found.'}
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2.5 border-t border-white/10 pt-4">
              {viewTarget.mantra && (
                <button
                  type="button"
                  onClick={() => handleCopy(viewTarget.mantra)}
                  className="btn-secondary"
                >
                  <Copy className="h-4 w-4" />
                  Copy Text
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const target = viewTarget;
                  setViewTarget(null);
                  handleOpenEdit(target);
                }}
                className="btn-gold"
              >
                <Edit3 className="h-4 w-4" />
                Edit Mantra
              </button>
            </div>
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
            if (e.target === e.currentTarget && !savingEdit) setEditTarget(null);
          }}
        >
          <div className="divine-card animate-fade-in-up w-full max-w-xl border-[#E9A832]/30 p-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-lg font-bold text-white">Edit Mantra</h3>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                disabled={savingEdit}
                className="rounded-lg p-1.5 text-[#C8B6D8] hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {loadingDetail ? (
              <LoadingSpinner label="Loading mantra details..." />
            ) : (
              <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                    Mantra Title <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="divine-input"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                    Full Mantra Text <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    rows={5}
                    maxLength={5000}
                    value={editMantra}
                    onChange={(e) => setEditMantra(e.target.value)}
                    className="divine-input resize-y"
                    required
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => setEditTarget(null)}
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
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Mantra"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete Mantra"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default MantrasPage;
