import React, { useEffect, useState } from 'react';
import { Baby, Plus, Trash2 } from 'lucide-react';
import { balSanskarService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ImageUploadField from '../components/common/ImageUploadField';

const INITIAL_FORM = {
  type: 'shloka',
  title: '',
  sanskrit: '',
  meaning: '',
  text: '',
  moral: '',
  imageUrl: '',
};

const BalSanskarAdminPage = () => {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadItems = async () => {
    try {
      setItems(await balSanskarService.getAll());
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load Bal Sanskar content'));
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Title is required');
      return;
    }
    try {
      await balSanskarService.create(form);
      toast.success('Bal Sanskar item added!');
      setForm(INITIAL_FORM);
      await loadItems();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not add item'));
    }
  };

  const handleDelete = async (id) => {
    try {
      await balSanskarService.remove(id);
      setItems((prev) => prev.filter((i) => i._id !== id));
      toast.success('Item deleted');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Delete failed'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
          <Baby className="h-6 w-6 text-[#E9A832]" />
          Bal Sanskar Corner
        </h1>
        <p className="mt-1 text-sm text-[#C8B6D8]">
          Add simple Sanskrit shlokas and moral devotional stories for kids.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/80 p-5 md:grid-cols-2"
      >
        <select
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
          className="rounded-xl border border-white/10 bg-[#1B0B28] px-4 py-2.5 text-sm text-white"
        >
          <option value="shloka">Shloka</option>
          <option value="story">Moral Story</option>
        </select>
        <input
          type="text"
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
        />
        {form.type === 'shloka' ? (
          <>
            <textarea
              rows={2}
              placeholder="Sanskrit Shloka..."
              value={form.sanskrit}
              onChange={(e) => setForm({ ...form, sanskrit: e.target.value })}
              className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
            />
            <textarea
              rows={2}
              placeholder="Hindi Meaning..."
              value={form.meaning}
              onChange={(e) => setForm({ ...form, meaning: e.target.value })}
              className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white"
            />
          </>
        ) : (
          <>
            <ImageUploadField
              label="Story Image (optional)"
              value={form.imageUrl}
              onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
              onUploadingChange={setUploadingImage}
              className="md:col-span-2"
            />
            <input
              type="text"
              placeholder="Moral / सीख"
              value={form.moral}
              onChange={(e) => setForm({ ...form, moral: e.target.value })}
              className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white md:col-span-2"
            />
            <textarea
              rows={3}
              placeholder="Full Story..."
              value={form.text}
              onChange={(e) => setForm({ ...form, text: e.target.value })}
              className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white md:col-span-2"
            />
          </>
        )}
        <div className="flex justify-end md:col-span-2">
          <button
            type="submit"
            disabled={uploadingImage}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67C2B] px-5 py-2.5 text-sm font-semibold text-[#1A0B26] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" /> Add Item
          </button>
        </div>
      </form>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#230E34]/60 p-8 text-center text-sm text-[#C8B6D8]">
          No Bal Sanskar items found yet. Add your first shloka or story above.
        </div>
      ) : (
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <div
            key={item._id}
            className="rounded-2xl border border-[#E9A832]/20 bg-[#230E34] p-4"
          >
            {item.imageUrl && (
              <img
                src={item.imageUrl}
                alt={item.title}
                className="mb-3 h-36 w-full rounded-xl object-cover border border-white/10"
              />
            )}
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="rounded-full bg-[#E9A832]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#FEDB7A]">
                  {item.type}
                </span>
                <h3 className="mt-1.5 font-semibold text-white">{item.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(item._id)}
                className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 whitespace-pre-line text-xs text-white/80">
              {item.type === 'shloka' ? `${item.sanskrit}\n${item.meaning}` : item.text}
            </p>
            {item.moral && <p className="mt-2 text-xs text-emerald-300">{item.moral}</p>}
          </div>
        ))}
      </div>
      )}
    </div>
  );
};

export default BalSanskarAdminPage;
