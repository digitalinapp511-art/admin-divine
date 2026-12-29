import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  Edit3,
  ExternalLink,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { bookService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ImageUploadField from '../components/common/ImageUploadField';

const CATEGORIES = [
  { value: 'gita', label: 'भगवद्गीता (Gita)' },
  { value: 'ramayan', label: 'रामचरितमानस (Ramayan)' },
  { value: 'puran', label: 'पुराण (Puran)' },
  { value: 'chalisa', label: 'चालीसा (Chalisa)' },
  { value: 'stotra', label: 'स्तोत्र (Stotra)' },
  { value: 'other', label: 'अन्य ग्रंथ (Other)' },
];

const INITIAL_FORM = {
  title: '',
  subtitle: '',
  category: 'gita',
  icon: '📖',
  color: '#E87522',
  coverImageUrl: '',
  pdfUrl: '',
  pages: [],
};

const GitaLibraryAdminPage = () => {
  const { toast } = useToast();
  const pdfInputRef = useRef(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [previewPageIdx, setPreviewPageIdx] = useState(0);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadBooks = async () => {
    setLoading(true);
    try {
      setBooks(await bookService.getAll());
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load Gita & Books Library'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const handlePdfSelect = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Please select a valid PDF file (.pdf)');
      return;
    }

    setExtracting(true);
    try {
      const res = await bookService.uploadPdf(file);
      const extractedPages = res?.pages || [];
      setForm((prev) => ({
        ...prev,
        title: prev.title || file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim(),
        pdfUrl: res?.pdfUrl || prev.pdfUrl,
        pages: extractedPages,
      }));
      setPreviewPageIdx(0);
      toast.success(`Extracted ${extractedPages.length} readable text pages from PDF!`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not extract text from PDF'));
    } finally {
      setExtracting(false);
      if (pdfInputRef.current) pdfInputRef.current.value = '';
    }
  };

  const updateCurrentPage = (field, value) => {
    setForm((prev) => {
      const nextPages = [...prev.pages];
      if (!nextPages[previewPageIdx]) return prev;
      nextPages[previewPageIdx] = {
        ...nextPages[previewPageIdx],
        [field]: value,
      };
      return { ...prev, pages: nextPages };
    });
  };

  const addBlankPage = () => {
    setForm((prev) => {
      const nextNum = prev.pages.length + 1;
      const nextPages = [
        ...prev.pages,
        { pageNumber: nextNum, heading: `पृष्ठ ${nextNum}`, content: '' },
      ];
      setPreviewPageIdx(nextPages.length - 1);
      return { ...prev, pages: nextPages };
    });
  };

  const removeCurrentPage = () => {
    setForm((prev) => {
      if (prev.pages.length <= 1) return prev;
      const nextPages = prev.pages
        .filter((_, idx) => idx !== previewPageIdx)
        .map((p, idx) => ({ ...p, pageNumber: idx + 1 }));
      setPreviewPageIdx((idx) => Math.max(0, Math.min(idx, nextPages.length - 1)));
      return { ...prev, pages: nextPages };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Book title is required');
      return;
    }
    const validPages = form.pages.filter((p) => (p.content || '').trim().length > 0);
    if (validPages.length === 0) {
      toast.error('Please upload a PDF (or add page text) first');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        category: form.category,
        icon: form.icon.trim() || '📖',
        color: form.color || '#E87522',
        coverImageUrl: form.coverImageUrl,
        pdfUrl: form.pdfUrl,
        pages: validPages.map((p, idx) => ({
          pageNumber: idx + 1,
          heading: (p.heading || '').trim() || `पृष्ठ ${idx + 1}`,
          content: p.content.trim(),
        })),
      };

      if (editingId) {
        await bookService.update(editingId, payload);
        toast.success('Book updated successfully!');
      } else {
        await bookService.create(payload);
        toast.success('Book published! It is now readable as a text book in Flutter.');
      }
      setEditingId(null);
      setForm(INITIAL_FORM);
      setPreviewPageIdx(0);
      await loadBooks();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not save book'));
    } finally {
      setSaving(false);
    }
  };

  const handleEditBook = async (id) => {
    try {
      const full = await bookService.getById(id);
      if (!full) return;
      setEditingId(full._id);
      setForm({
        title: full.title || '',
        subtitle: full.subtitle || '',
        category: full.category || 'gita',
        icon: full.icon || '📖',
        color: full.color || '#E87522',
        coverImageUrl: full.coverImageUrl || '',
        pdfUrl: full.pdfUrl || '',
        pages: full.pages || [],
      });
      setPreviewPageIdx(0);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not load book pages'));
    }
  };

  const handleDelete = async (id) => {
    try {
      await bookService.remove(id);
      setBooks((prev) => prev.filter((b) => b._id !== id));
      toast.success('Book deleted');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Delete failed'));
    }
  };

  const currentPage = form.pages[previewPageIdx] || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
            <BookOpenCheck className="h-6 w-6 text-[#E9A832]" />
            Gita &amp; Scripture Books Library
          </h1>
          <p className="mt-1 text-sm text-[#C8B6D8]">
            Upload any scripture PDF — backend automatically converts it into readable book pages for the Flutter Book Reader!
          </p>
        </div>
        <button
          type="button"
          onClick={loadBooks}
          className="flex items-center gap-2 rounded-xl border border-[#E9A832]/30 bg-white/5 px-4 py-2 text-sm text-[#FEDB7A] hover:bg-white/10"
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {/* Upload & Book Editor Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/85 p-5"
      >
        {/* Step 1: PDF Upload Dropzone */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#FEDB7A]/90">
            <FileText className="h-4 w-4 text-[#E9A832]" />
            Step 1: Upload Scripture PDF (Auto Text Extraction to Book Pages)
          </label>
          <input
            ref={pdfInputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => handlePdfSelect(e.target.files?.[0])}
            className="hidden"
          />
          <button
            type="button"
            disabled={extracting}
            onClick={() => pdfInputRef.current?.click()}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-dashed border-[#E9A832]/45 bg-black/25 px-4 py-5 text-sm text-[#FEDB7A] transition hover:border-[#E9A832] hover:bg-[#E9A832]/10 disabled:opacity-60"
          >
            {extracting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin text-[#E9A832]" />
                <span>Extracting readable text pages from PDF...</span>
              </>
            ) : (
              <>
                <UploadCloud className="h-5 w-5 text-[#E9A832]" />
                <span>
                  {form.pages.length > 0
                    ? `PDF Loaded (${form.pages.length} pages) — Click to replace PDF`
                    : 'Click to upload Gita / Scripture PDF (.pdf)'}
                </span>
              </>
            )}
          </button>
          <p className="mt-1.5 text-[11px] text-[#C8B6D8]/70">
            Tip: Text-based PDF upload karein (scanned image PDF nahi). Extract hone ke baad neeche har page ka text preview/edit kar sakte hain.
          </p>
        </div>

        {/* Step 2: Book Metadata */}
        <div className="grid gap-4 md:grid-cols-2">
          <input
            type="text"
            placeholder="Book title (e.g. श्रीमद्भगवद्गीता)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none"
          />
          <input
            type="text"
            placeholder="Subtitle (e.g. 18 अध्याय • संपूर्ण हिंदी अर्थ)"
            value={form.subtitle}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none"
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="rounded-xl border border-white/10 bg-[#1B0B28] px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Icon"
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              className="w-20 rounded-xl border border-white/10 bg-black/25 px-3 py-2.5 text-center text-lg text-white focus:border-[#E9A832] focus:outline-none"
            />
            <input
              type="color"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
              className="h-10 w-16 cursor-pointer rounded-xl border border-white/10 bg-black/25 p-1"
              title="Card accent color"
            />
            <button
              type="button"
              onClick={addBlankPage}
              className="flex-1 rounded-xl border border-[#E9A832]/30 bg-white/5 px-3 py-2 text-xs font-semibold text-[#FEDB7A] hover:bg-white/10"
            >
              + Add Manual Page
            </button>
          </div>
          <ImageUploadField
            label="Book Cover Image (optional)"
            value={form.coverImageUrl}
            onChange={(url) => setForm((prev) => ({ ...prev, coverImageUrl: url }))}
            onUploadingChange={setUploadingCover}
            className="md:col-span-2"
          />
        </div>

        {/* Step 3: Live Book Page Text Preview & Editor */}
        {form.pdfUrl && (
          <div className="space-y-2 rounded-2xl border border-amber-400/35 bg-amber-500/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#FEDB7A]">
                📄 Original PDF Attached — Flutter app will display pixel-perfect Hindi PDF (with Pinch-to-Zoom &amp; PDF/Text toggle)!
              </p>
              <a
                href={form.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[#E9A832]/40 bg-[#E9A832]/15 px-3 py-1 text-xs font-semibold text-[#FEDB7A] hover:bg-[#E9A832]/25"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Open Original PDF
              </a>
            </div>
            {currentPage && (() => {
              const sample = String(currentPage.content || '');
              const dev = (sample.match(/[\u0900-\u097F]/g) || []).length;
              const asc = (sample.match(/[A-Za-z]/g) || []).length;
              const looksLegacy = asc > 60 && dev / Math.max(1, dev + asc) < 0.25;
              return looksLegacy ? (
                <p className="text-xs text-amber-200">
                  ℹ️ Is PDF mein legacy Hindi font (KrutiDev/DevLys) detect hua hai — isliye Flutter app devotees ko auto-switch karke <strong>Original Hindi PDF</strong> dikhayegi (garbled text nahi!).
                </p>
              ) : null;
            })()}
          </div>
        )}
        {currentPage && (
          <div className="space-y-3 rounded-2xl border border-[#E9A832]/30 bg-[#1B0B28]/90 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#FEDB7A]">
                Book Page Preview / Editor — Page {previewPageIdx + 1} of {form.pages.length}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={previewPageIdx === 0}
                  onClick={() => setPreviewPageIdx((i) => Math.max(0, i - 1))}
                  className="rounded-lg border border-white/15 bg-white/5 p-1.5 text-white disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs text-[#C8B6D8]">
                  {previewPageIdx + 1} / {form.pages.length}
                </span>
                <button
                  type="button"
                  disabled={previewPageIdx >= form.pages.length - 1}
                  onClick={() => setPreviewPageIdx((i) => Math.min(form.pages.length - 1, i + 1))}
                  className="rounded-lg border border-white/15 bg-white/5 p-1.5 text-white disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                {form.pages.length > 1 && (
                  <button
                    type="button"
                    onClick={removeCurrentPage}
                    className="ml-2 rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20"
                    title="Remove this page"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <input
              type="text"
              placeholder="Page heading (e.g. अध्याय 1)"
              value={currentPage.heading || ''}
              onChange={(e) => updateCurrentPage('heading', e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/25 px-3.5 py-2 text-sm font-semibold text-[#FEDB7A] focus:border-[#E9A832] focus:outline-none"
            />
            <textarea
              rows={8}
              placeholder="Extracted book page text..."
              value={currentPage.content || ''}
              onChange={(e) => updateCurrentPage('content', e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#FFF8EB] p-4 text-sm leading-relaxed text-[#2E1E10] focus:border-[#E9A832] focus:outline-none"
            />
          </div>
        )}

        <div className="flex justify-end gap-2">
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(INITIAL_FORM);
                setPreviewPageIdx(0);
              }}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-[#C8B6D8]"
            >
              Cancel Edit
            </button>
          )}
          <button
            type="submit"
            disabled={saving || extracting || uploadingCover}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67C2B] px-5 py-2.5 text-sm font-semibold text-[#1A0B26] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Publishing...' : editingId ? 'Update Book' : 'Publish Book to App'}
          </button>
        </div>
      </form>

      {/* Published Books Grid */}
      {loading ? (
        <p className="text-sm text-[#C8B6D8]">Loading books...</p>
      ) : books.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#230E34]/60 p-8 text-center text-sm text-[#C8B6D8]">
          No books uploaded yet. Upload your first Gita or Scripture PDF above!
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((b) => (
            <div
              key={b._id}
              className="overflow-hidden rounded-2xl border border-[#E9A832]/25 bg-[#230E34]"
            >
              {b.coverImageUrl ? (
                <img src={b.coverImageUrl} alt={b.title} className="h-36 w-full object-cover" />
              ) : (
                <div
                  className="flex h-28 items-center justify-center text-5xl"
                  style={{ background: `linear-gradient(135deg, ${b.color || '#E87522'}55, #1A0B26)` }}
                >
                  {b.icon || '📖'}
                </div>
              )}
              <div className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-[#FEDB7A]">{b.title}</h3>
                    <p className="truncate text-xs text-[#C8B6D8]">{b.subtitle || b.category}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#E9A832]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#FEDB7A]">
                    {b.totalPages || 0} Pages
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleEditBook(b._id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E9A832]/30 bg-[#E9A832]/10 px-2.5 py-1 text-xs font-semibold text-[#FEDB7A] hover:bg-[#E9A832]/20"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Read / Edit Pages
                  </button>
                  {b.pdfUrl && (
                    <a
                      href={b.pdfUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-sky-300 hover:underline"
                    >
                      PDF <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(b._id)}
                    className="ml-auto rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GitaLibraryAdminPage;
