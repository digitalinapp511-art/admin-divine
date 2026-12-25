import React, { useEffect, useState } from 'react';
import { Edit3, Palette, Plus, Trash2, RefreshCw } from 'lucide-react';
import { posterService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ImageUploadField from '../components/common/ImageUploadField';

const INITIAL_FORM = {
  title: '',
  quote: '',
  category: 'Suvichar',
  imageUrl: '',
  frameStyle: 'royal_gold',
  order: 0,
};

const PostersAdminPage = () => {
  const { toast } = useToast();
  const [posters, setPosters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadPosters = async () => {
    setLoading(true);
    try {
      const list = await posterService.getAll();
      setPosters(list);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load poster templates'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosters();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.quote.trim() || !form.imageUrl.trim()) {
      toast.error('Title, quote, and uploaded image are required');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, order: Number(form.order) || 0 };
      if (editingId) {
        await posterService.update(editingId, payload);
        toast.success('Poster template updated!');
      } else {
        await posterService.create(payload);
        toast.success('Poster template added successfully!');
      }
      setEditingId(null);
      setForm(INITIAL_FORM);
      await loadPosters();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not save poster template'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await posterService.remove(id);
      toast.success('Poster template deleted');
      setPosters((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Delete failed'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
            <Palette className="h-6 w-6 text-[#E9A832]" />
            Suvichar &amp; Festival Posters
          </h1>
          <p className="mt-1 text-sm text-[#C8B6D8]">
            Manage poster templates shown inside the Flutter Poster Maker.
          </p>
        </div>
        <button
          type="button"
          onClick={loadPosters}
          className="flex items-center gap-2 rounded-xl border border-[#E9A832]/30 bg-white/5 px-4 py-2 text-sm text-[#FEDB7A] hover:bg-white/10"
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/80 p-5 md:grid-cols-2"
      >
        <input
          type="text"
          placeholder="Template title (e.g. Subh Prabhat Ram)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white placeholder-[#C8B6D8]/50 focus:border-[#E9A832] focus:outline-none md:col-span-2"
        />
        <ImageUploadField
          label="Poster Image"
          required
          value={form.imageUrl}
          onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
          onUploadingChange={setUploadingImage}
          className="md:col-span-2"
        />
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="rounded-xl border border-white/10 bg-[#1B0B28] px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none"
        >
          <option value="Suvichar">Suvichar</option>
          <option value="Festival">Festival</option>
          <option value="Good Morning">Good Morning</option>
          <option value="Mahadev">Mahadev</option>
          <option value="Ram">Ram</option>
          <option value="Krishna">Krishna</option>
        </select>
        <select
          value={form.frameStyle}
          onChange={(e) => setForm({ ...form, frameStyle: e.target.value })}
          className="rounded-xl border border-white/10 bg-[#1B0B28] px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none"
        >
          <option value="royal_gold">Royal Gold</option>
          <option value="saffron">Saffron Banner</option>
          <option value="dark_glass">Dark Glass</option>
        </select>
        <textarea
          rows={2}
          placeholder="Devotional quote / suvichar text..."
          value={form.quote}
          onChange={(e) => setForm({ ...form, quote: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white placeholder-[#C8B6D8]/50 focus:border-[#E9A832] focus:outline-none md:col-span-2"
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
            disabled={saving || uploadingImage}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67C2B] px-5 py-2.5 text-sm font-semibold text-[#1A0B26] shadow-gold hover:opacity-95 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            {saving ? 'Saving...' : editingId ? 'Update Poster Template' : 'Add Poster Template'}
          </button>
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-[#C8B6D8]">Loading poster templates...</p>
      ) : posters.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-sm text-[#C8B6D8]">
          No poster templates found yet. Add your first template above!
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posters.map((p) => (
            <div
              key={p._id}
              className="overflow-hidden rounded-2xl border border-[#E9A832]/20 bg-[#230E34]"
            >
              <img
                src={p.imageUrl}
                alt={p.title}
                className="h-40 w-full object-cover"
              />
              <div className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-[#FEDB7A]">{p.title}</h3>
                    <span className="text-xs text-[#C8B6D8]/75">
                      {p.category} • {p.frameStyle}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(p._id);
                        setForm({
                          title: p.title || '',
                          quote: p.quote || '',
                          category: p.category || 'Suvichar',
                          imageUrl: p.imageUrl || '',
                          frameStyle: p.frameStyle || 'royal_gold',
                          order: p.order || 0,
                        });
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="rounded-lg p-1.5 text-[#FEDB7A] hover:bg-white/10"
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p._id)}
                      className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-white/80">{p.quote}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PostersAdminPage;
