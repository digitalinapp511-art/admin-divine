import React, { useEffect, useState } from 'react';
import { Edit3, Landmark, MapPin, Plus, Trash2 } from 'lucide-react';
import { templeService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ImageUploadField from '../components/common/ImageUploadField';

const INITIAL_FORM = {
  name: '',
  city: '',
  state: '',
  timing: 'सुबह 6:00 – रात 9:30',
  nextAarti: 'संध्या आरती 7:00 PM',
  imageUrl: '',
  liveUrl: '',
  status: 'LIVE',
};

const TemplesAdminPage = () => {
  const { toast } = useToast();
  const [temples, setTemples] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadTemples = async () => {
    setLoading(true);
    try {
      setTemples(await templeService.getAll());
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load temples'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemples();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.city || !form.state || !form.imageUrl) {
      toast.error('Name, city, state, and uploaded image are required');
      return;
    }
    try {
      if (editingId) {
        await templeService.update(editingId, form);
        toast.success('Temple updated!');
      } else {
        await templeService.create(form);
        toast.success('Temple added successfully!');
      }
      setEditingId(null);
      setForm(INITIAL_FORM);
      await loadTemples();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not save temple'));
    }
  };

  const handleDelete = async (id) => {
    try {
      await templeService.remove(id);
      setTemples((prev) => prev.filter((t) => t._id !== id));
      toast.success('Temple deleted');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Delete failed'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
          <Landmark className="h-6 w-6 text-[#E9A832]" />
          Live Darshan &amp; Temples
        </h1>
        <p className="mt-1 text-sm text-[#C8B6D8]">
          Manage temples directory, aarti schedules, and live darshan links.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/80 p-5 md:grid-cols-2"
      >
        <input
          type="text"
          placeholder="Temple name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none"
        />
        <input
          type="text"
          placeholder="City (e.g. अयोध्या)"
          value={form.city}
          onChange={(e) => setForm({ ...form, city: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none"
        />
        <input
          type="text"
          placeholder="State (e.g. उत्तर प्रदेश)"
          value={form.state}
          onChange={(e) => setForm({ ...form, state: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none"
        />
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          className="rounded-xl border border-white/10 bg-[#1B0B28] px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none"
        >
          <option value="LIVE">LIVE</option>
          <option value="OPEN">OPEN</option>
          <option value="CLOSED">CLOSED</option>
        </select>
        <input
          type="text"
          placeholder="Darshan timing"
          value={form.timing}
          onChange={(e) => setForm({ ...form, timing: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none"
        />
        <input
          type="text"
          placeholder="Next Aarti time"
          value={form.nextAarti}
          onChange={(e) => setForm({ ...form, nextAarti: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none"
        />
        <ImageUploadField
          label="Temple Image"
          required
          value={form.imageUrl}
          onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
          onUploadingChange={setUploadingImage}
          className="md:col-span-2"
        />
        <input
          type="text"
          placeholder="Live Stream URL (optional)"
          value={form.liveUrl}
          onChange={(e) => setForm({ ...form, liveUrl: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none md:col-span-2"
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
            <Plus className="h-4 w-4" /> {editingId ? 'Update Temple' : 'Add Temple'}
          </button>
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-[#C8B6D8]">Loading temples...</p>
      ) : temples.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#230E34]/60 p-8 text-center text-sm text-[#C8B6D8]">
          No temples found yet. Add your first live darshan temple above.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {temples.map((t) => (
            <div
              key={t._id}
              className="flex gap-4 rounded-2xl border border-[#E9A832]/20 bg-[#230E34] p-4"
            >
              <img
                src={t.imageUrl}
                alt={t.name}
                className="h-24 w-24 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="truncate font-semibold text-[#FEDB7A]">{t.name}</h3>
                  <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-200">
                    {t.status}
                  </span>
                </div>
                <p className="flex items-center gap-1 text-xs text-[#C8B6D8]">
                  <MapPin className="h-3.5 w-3.5 text-[#E9A832]" /> {t.city}, {t.state}
                </p>
                <p className="text-xs text-white/75">{t.timing}</p>
                <p className="text-xs text-[#E9A832]">Next Aarti: {t.nextAarti}</p>
                <div className="mt-1 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(t._id);
                      setForm({
                        name: t.name || '',
                        city: t.city || '',
                        state: t.state || '',
                        timing: t.timing || '',
                        nextAarti: t.nextAarti || '',
                        imageUrl: t.imageUrl || '',
                        liveUrl: t.liveUrl || '',
                        status: t.status || 'OPEN',
                      });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1 text-xs text-[#FEDB7A] hover:underline"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(t._id)}
                    className="inline-flex items-center gap-1 text-xs text-rose-300 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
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

export default TemplesAdminPage;
