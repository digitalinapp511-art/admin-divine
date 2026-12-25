import React, { useEffect, useState } from 'react';
import { BookMarked, Edit3, Plus, Trash2 } from 'lucide-react';
import { vratKathaService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ImageUploadField from '../components/common/ImageUploadField';

const INITIAL_FORM = {
  slug: '',
  title: '',
  day: '',
  imageUrl: '',
  katha: '',
  vidhiText: '',
  samagriText: '',
};

const VratKathaAdminPage = () => {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadItems = async () => {
    try {
      setItems(await vratKathaService.getAll());
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load vrat kathas'));
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.slug || !form.title || !form.day || !form.katha) {
      toast.error('Slug, title, day, and katha are required');
      return;
    }
    try {
      const payload = {
        slug: form.slug.trim(),
        title: form.title.trim(),
        day: form.day.trim(),
        imageUrl: form.imageUrl.trim(),
        katha: form.katha.trim(),
        vidhi: form.vidhiText.split('\n').map((s) => s.trim()).filter(Boolean),
        samagri: form.samagriText.split(',').map((s) => s.trim()).filter(Boolean),
      };
      if (editingId) {
        await vratKathaService.update(editingId, payload);
        toast.success('Vrat katha updated!');
      } else {
        await vratKathaService.create(payload);
        toast.success('Vrat katha added!');
      }
      setEditingId(null);
      setForm(INITIAL_FORM);
      await loadItems();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not save vrat katha'));
    }
  };

  const handleDelete = async (id) => {
    try {
      await vratKathaService.remove(id);
      setItems((prev) => prev.filter((i) => i._id !== id));
      toast.success('Vrat katha deleted');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Delete failed'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
          <BookMarked className="h-6 w-6 text-[#E9A832]" />
          Vrat Katha &amp; Puja Vidhi
        </h1>
        <p className="mt-1 text-sm text-[#C8B6D8]">
          Manage vrat stories, step-by-step vidhi, and samagri checklists.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/80 p-5 md:grid-cols-2"
      >
        <input
          type="text"
          placeholder="Slug (e.g. somwar-vrat)"
          value={form.slug}
          onChange={(e) => setForm({ ...form, slug: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
        />
        <input
          type="text"
          placeholder="Title (e.g. सोमवार शिव व्रत कथा)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
        />
        <input
          type="text"
          placeholder="Day (e.g. प्रत्येक सोमवार)"
          value={form.day}
          onChange={(e) => setForm({ ...form, day: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white md:col-span-2"
        />
        <ImageUploadField
          label="Vrat Katha Cover Image (optional)"
          value={form.imageUrl}
          onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
          onUploadingChange={setUploadingImage}
          className="md:col-span-2"
        />
        <textarea
          rows={3}
          placeholder="Full Katha..."
          value={form.katha}
          onChange={(e) => setForm({ ...form, katha: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white md:col-span-2"
        />
        <textarea
          rows={3}
          placeholder="Puja Vidhi (one step per line)..."
          value={form.vidhiText}
          onChange={(e) => setForm({ ...form, vidhiText: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
        />
        <textarea
          rows={3}
          placeholder="Samagri (comma separated)..."
          value={form.samagriText}
          onChange={(e) => setForm({ ...form, samagriText: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
        />
        <div className="flex justify-end gap-2 md:col-span-2">
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(INITIAL_FORM);
              }}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-[#C8B6D8]"
            >
              Cancel Edit
            </button>
          )}
          <button
            type="submit"
            disabled={uploadingImage}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67C2B] px-5 py-2.5 text-sm font-semibold text-[#1A0B26] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" /> {editingId ? 'Update Vrat Katha' : 'Save Vrat Katha'}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#230E34]/60 p-8 text-center text-sm text-[#C8B6D8]">
            No vrat kathas found yet. Save your first vrat katha above.
          </div>
        ) : (
          items.map((item) => (
          <div
            key={item._id}
            className="rounded-2xl border border-[#E9A832]/20 bg-[#230E34] p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                {item.imageUrl && (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-14 w-14 shrink-0 rounded-xl object-cover border border-white/10"
                  />
                )}
                <div className="min-w-0">
                  <h3 className="truncate font-semibold text-[#FEDB7A]">{item.title}</h3>
                  <p className="text-xs text-[#C8B6D8]">
                    {item.day} • {item.slug} • {(item.samagri || []).length} samagri items
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(item._id);
                    setForm({
                      slug: item.slug || '',
                      title: item.title || '',
                      day: item.day || '',
                      imageUrl: item.imageUrl || '',
                      katha: item.katha || '',
                      vidhiText: (item.vidhi || []).join('\n'),
                      samagriText: (item.samagri || []).join(', '),
                    });
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="rounded-lg p-1.5 text-[#FEDB7A] hover:bg-white/10"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item._id)}
                  className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <p className="mt-2 line-clamp-2 text-xs text-white/80">{item.katha}</p>
          </div>
          ))
        )}
      </div>
    </div>
  );
};

export default VratKathaAdminPage;
