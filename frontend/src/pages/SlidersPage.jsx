import React, { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  ExternalLink,
  Eye,
  Image as ImageIcon,
  Layers,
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
import { sliderService } from '../services/sliderService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatDate, formatFileSize, validateImageFile } from '../utils/formatters';
import { safeHttpUrl, safeMediaUrl, verifyFileMagicBytes } from '../utils/security';

const SlidersPage = () => {
  const { toast } = useToast();

  const [sliders, setSliders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Create form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [creating, setCreating] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Preview & Delete
  const [previewItem, setPreviewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSliders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await sliderService.getAll();
      setSliders(res.sliders || res.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to fetch sliders.'));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadSliders();
  }, [loadSliders]);

  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  useEffect(() => {
    if (!previewItem) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewItem]);

  const handleSelectImage = async (file) => {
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
    if (imagePreview && imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.warning('Please enter both slider title and description.');
      return;
    }
    if (!imageFile) {
      toast.warning('Please select a slider banner image.');
      return;
    }

    setCreating(true);
    setUploadProgress(0);
    try {
      const formData = new FormData();
      formData.append('title', title.trim());
      formData.append('description', description.trim());
      formData.append('image', imageFile);

      await sliderService.create(formData, (evt) => {
        if (evt.total) {
          setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      });

      toast.success(`Slider "${title.trim()}" added.`);
      setTitle('');
      setDescription('');
      setImageFile(null);
      if (imagePreview && imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
      setImagePreview('');
      loadSliders();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create slider.'));
    } finally {
      setCreating(false);
      setUploadProgress(0);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await sliderService.remove(deleteTarget._id);
      toast.success(`Slider "${deleteTarget.title}" deleted.`);
      setDeleteTarget(null);
      loadSliders();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete slider.'));
    } finally {
      setDeleting(false);
    }
  };

  const filtered = sliders.filter((s) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      (s.title || '').toLowerCase().includes(q) ||
      (s.description || '').toLowerCase().includes(q)
    );
  });

  const safePreviewImg = safeMediaUrl(previewItem?.imageUrl || '');
  const safeExternalUrl = safeHttpUrl(previewItem?.imageUrl || '');

  return (
    <div className="space-y-6">
      {/* Create Slider Card */}
      <div className="divine-card space-y-5 p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-white">Home Sliders &amp; Banners</h2>
            <p className="text-xs text-[#C8B6D8]/75">
              {sliders.length} featured {sliders.length === 1 ? 'slider' : 'sliders'} configured for the app carousel
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#C8B6D8]/60" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sliders..."
              className="divine-input pl-10"
            />
          </div>
        </div>

        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 gap-5 rounded-2xl border border-[#E9A832]/15 bg-[#1A0B26]/55 p-5 lg:grid-cols-12"
        >
          <div className="space-y-4 lg:col-span-6">
            <div>
              <label htmlFor="slider-title" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                Slider Title <span className="text-rose-400">*</span>
              </label>
              <input
                id="slider-title"
                type="text"
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., भगवान श्री कृष्ण"
                className="divine-input"
                required
              />
            </div>

            <div>
              <label htmlFor="slider-desc" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                Description <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="slider-desc"
                rows={3}
                maxLength={400}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short devotional caption shown on the slider..."
                className="divine-input resize-none"
                required
              />
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-4 lg:col-span-6">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                Banner Image <span className="text-rose-400">*</span>
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="h-28 w-full overflow-hidden rounded-xl border border-[#E9A832]/25 bg-[#12071B] sm:w-44 shrink-0">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Slider preview" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center text-[#C8B6D8]/50">
                      <ImageIcon className="h-6 w-6" />
                      <span className="mt-1 text-[10px]">Banner Preview</span>
                    </div>
                  )}
                </div>

                <label className="flex flex-1 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#E9A832]/35 bg-[#1A0B26]/80 px-4 py-6 text-center transition hover:border-[#E9A832]/65">
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleSelectImage(file);
                      e.target.value = '';
                    }}
                  />
                  <UploadCloud className="h-5 w-5 text-[#FEDB7A]" />
                  <span className="mt-1.5 text-xs font-semibold text-white">
                    {imageFile ? imageFile.name : 'Upload Banner Image'}
                  </span>
                  <span className="mt-0.5 text-[11px] text-[#C8B6D8]/70">
                    {imageFile ? formatFileSize(imageFile.size) : 'JPG, PNG, WEBP (max 10 MB)'}
                  </span>
                </label>
              </div>
            </div>

            {creating && uploadProgress > 0 && (
              <div>
                <div className="mb-1 flex justify-between text-xs text-[#FEDB7A]">
                  <span>Uploading slider...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[#1A0B26]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#E9A832] to-[#FEDB7A]"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button type="submit" disabled={creating} className="btn-gold">
                {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Add Slider
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Sliders Grid */}
      {loading ? (
        <LoadingSpinner label="Loading sliders..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No sliders found"
          description="Add a promotional or devotional slider banner above."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((slider) => {
            const safeImg = safeMediaUrl(slider.imageUrl || '');
            return (
              <div key={slider._id} className="divine-card-hover flex flex-col overflow-hidden">
                <div
                  onClick={() => setPreviewItem(slider)}
                  className="group relative aspect-video cursor-pointer overflow-hidden bg-[#12071B]"
                >
                  {safeImg && (
                    <img
                      src={safeImg}
                      alt={slider.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1A0B26] via-transparent to-transparent opacity-80" />
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="text-base font-bold text-white">{slider.title}</h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#C8B6D8]/85">
                      {slider.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="text-xs text-[#C8B6D8]/70">{formatDate(slider.createdAt)}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(slider)}
                        className="rounded-lg border border-white/10 bg-white/5 p-2 text-[#C8B6D8] transition hover:border-[#E9A832]/40 hover:text-[#FEDB7A]"
                        title="Preview slider"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(slider)}
                        className="rounded-lg border border-rose-400/20 bg-rose-500/10 p-2 text-rose-300 transition hover:border-rose-400/50 hover:bg-rose-500/20"
                        title="Delete slider"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewItem(null);
          }}
        >
          <div className="divine-card animate-fade-in-up w-full max-w-2xl overflow-hidden border-[#E9A832]/30">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <h3 className="text-lg font-bold text-white">{previewItem.title}</h3>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-lg p-1.5 text-[#C8B6D8] hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="overflow-hidden rounded-2xl border border-[#E9A832]/20 bg-[#12071B]">
                {safePreviewImg && (
                  <img
                    src={safePreviewImg}
                    alt={previewItem.title}
                    className="max-h-96 w-full object-contain"
                  />
                )}
              </div>
              <p className="text-sm text-white/90">{previewItem.description}</p>
              <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#C8B6D8]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[#E9A832]" />
                  {formatDate(previewItem.createdAt)}
                </span>
                {safeExternalUrl && (
                  <a
                    href={safeExternalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open Image
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Slider"
        message={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete Slider"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default SlidersPage;
