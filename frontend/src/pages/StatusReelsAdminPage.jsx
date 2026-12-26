import React, { useEffect, useState } from 'react';
import { Clapperboard, Film, Heart, Plus, Trash2 } from 'lucide-react';
import { statusReelService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ImageUploadField from '../components/common/ImageUploadField';
import VideoUploadField from '../components/common/VideoUploadField';

const INITIAL_FORM = {
  title: '',
  quote: '',
  deity: 'Shiva',
  videoUrl: '',
  imageUrl: '',
  audioUrl: '',
};

const StatusReelsAdminPage = () => {
  const { toast } = useToast();
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadReels = async () => {
    setLoading(true);
    try {
      setReels(await statusReelService.getAll());
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load status reels'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReels();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.quote.trim() || (!form.videoUrl.trim() && !form.imageUrl.trim())) {
      toast.error('Title, quote, and either a video reel or cover image are required');
      return;
    }
    try {
      await statusReelService.create(form);
      toast.success('Status reel created!');
      setForm(INITIAL_FORM);
      await loadReels();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not create reel'));
    }
  };

  const handleDelete = async (id) => {
    try {
      await statusReelService.remove(id);
      setReels((prev) => prev.filter((r) => r._id !== id));
      toast.success('Status reel deleted');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Delete failed'));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
          <Clapperboard className="h-6 w-6 text-[#E9A832]" />
          Bhakti Status Reels
        </h1>
        <p className="mt-1 text-sm text-[#C8B6D8]">
          Publish vertical WhatsApp devotional status cards with ambient audio.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/80 p-5 md:grid-cols-2"
      >
        <input
          type="text"
          placeholder="Title (e.g. हर हर महादेव)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none"
        />
        <select
          value={form.deity}
          onChange={(e) => setForm({ ...form, deity: e.target.value })}
          className="rounded-xl border border-white/10 bg-[#1B0B28] px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none"
        >
          <option value="Shiva">Shiva</option>
          <option value="Ram">Ram</option>
          <option value="Krishna">Krishna</option>
          <option value="Hanuman">Hanuman</option>
          <option value="Durga">Durga</option>
          <option value="Ganesha">Ganesha</option>
        </select>
        <VideoUploadField
          label="Reel Video (MP4 / MOV / WEBM)"
          value={form.videoUrl}
          onChange={(url) => setForm((prev) => ({ ...prev, videoUrl: url }))}
          onUploadingChange={setUploadingVideo}
          className="md:col-span-2"
        />
        <ImageUploadField
          label={form.videoUrl ? 'Reel Thumbnail / Poster Image (optional)' : 'Reel Cover Image (if no video)'}
          required={!form.videoUrl}
          value={form.imageUrl}
          onChange={(url) => setForm((prev) => ({ ...prev, imageUrl: url }))}
          onUploadingChange={setUploadingImage}
          className="md:col-span-2"
        />
        <input
          type="text"
          placeholder="Audio URL (optional)"
          value={form.audioUrl}
          onChange={(e) => setForm({ ...form, audioUrl: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none md:col-span-2"
        />
        <textarea
          rows={2}
          placeholder="Sacred quote..."
          value={form.quote}
          onChange={(e) => setForm({ ...form, quote: e.target.value })}
          className="rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm text-white focus:border-[#E9A832] focus:outline-none md:col-span-2"
        />
        <div className="flex justify-end md:col-span-2">
          <button
            type="submit"
            disabled={uploadingImage || uploadingVideo}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#E9A832] to-[#F67C2B] px-5 py-2.5 text-sm font-semibold text-[#1A0B26] disabled:opacity-60"
          >
            <Plus className="h-4 w-4" /> Publish Reel
          </button>
        </div>
      </form>

      {loading ? (
        <p className="text-sm text-[#C8B6D8]">Loading status reels...</p>
      ) : reels.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#230E34]/60 p-8 text-center text-sm text-[#C8B6D8]">
          No status reels found yet. Add your first devotional reel above.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reels.map((r) => (
            <div
              key={r._id}
              className="overflow-hidden rounded-2xl border border-[#E9A832]/20 bg-[#230E34]"
            >
              <div className="relative bg-black">
                {r.videoUrl ? (
                  <video
                    src={r.videoUrl}
                    poster={r.imageUrl || undefined}
                    controls
                    playsInline
                    preload="metadata"
                    className="h-56 w-full object-cover"
                  />
                ) : (
                  <img src={r.imageUrl} alt={r.title} className="h-56 w-full object-cover" />
                )}
                {r.videoUrl && (
                  <span className="pointer-events-none absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-[#E9A832] px-2.5 py-0.5 text-[10px] font-bold text-[#1A0B26]">
                    <Film className="h-3 w-3" /> VIDEO REEL
                  </span>
                )}
              </div>
              <div className="space-y-2 p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-[#FEDB7A]">{r.title}</h3>
                    <span className="text-xs text-[#C8B6D8]/75">{r.deity}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(r._id)}
                    className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-white/80">{r.quote}</p>
                <div className="flex items-center gap-1.5 text-xs text-rose-300">
                  <Heart className="h-3.5 w-3.5" /> {r.likesCount || 0} likes
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StatusReelsAdminPage;
