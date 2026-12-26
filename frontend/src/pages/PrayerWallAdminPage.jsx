import React, { useEffect, useState } from 'react';
import { Heart, MapPin, MessageSquareHeart, RefreshCw, Search, Trash2 } from 'lucide-react';
import { prayerService } from '../services/newFeaturesService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const PrayerWallAdminPage = () => {
  const { toast } = useToast();
  const [prayers, setPrayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadPrayers = async () => {
    setLoading(true);
    try {
      setPrayers(await prayerService.getAllAdmin());
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load prayer wall'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPrayers();
  }, []);

  const handleDelete = async (id) => {
    try {
      await prayerService.deleteAdmin(id);
      setPrayers((prev) => prev.filter((p) => p._id !== id));
      toast.success('Prayer removed');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Delete failed'));
    }
  };

  const q = search.trim().toLowerCase();
  const filtered = q
    ? prayers.filter(
        (p) =>
          (p.name || '').toLowerCase().includes(q) ||
          (p.city || '').toLowerCase().includes(q) ||
          (p.prayer || '').toLowerCase().includes(q)
      )
    : prayers;

  const totalReactions = prayers.reduce((sum, p) => sum + (p.likesCount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold text-[#FEDB7A]">
            <MessageSquareHeart className="h-6 w-6 text-[#E9A832]" />
            Prarthana / Arzi Wall Moderation
          </h1>
          <p className="mt-1 text-sm text-[#C8B6D8]">
            Review devotee prayers, monitor “🙏 तथास्तु / ॐ” reactions, and remove spam posts.
          </p>
        </div>
        <button
          type="button"
          onClick={loadPrayers}
          className="flex items-center gap-2 rounded-xl border border-[#E9A832]/30 bg-white/5 px-4 py-2 text-sm text-[#FEDB7A] hover:bg-white/10"
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:max-w-md">
        <div className="rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/80 p-4">
          <p className="text-xs text-[#C8B6D8]/75">Total Prayers</p>
          <p className="mt-1 text-2xl font-extrabold text-[#FEDB7A]">{prayers.length}</p>
        </div>
        <div className="rounded-2xl border border-[#E9A832]/20 bg-[#230E34]/80 p-4">
          <p className="text-xs text-[#C8B6D8]/75">Total तथास्तु / ॐ</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-300">{totalReactions}</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#C8B6D8]/60" />
        <input
          type="text"
          placeholder="Search devotee name, city, or prayer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-black/25 py-2 pl-9 pr-3 text-sm text-white placeholder-[#C8B6D8]/50 focus:border-[#E9A832] focus:outline-none"
        />
      </div>

      {loading ? (
        <p className="text-sm text-[#C8B6D8]">Loading prayers...</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#230E34]/60 p-8 text-center text-sm text-[#C8B6D8]">
          No prayers found on the community wall yet.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((p) => (
            <div
              key={p._id}
              className="rounded-2xl border border-[#E9A832]/20 bg-[#230E34] p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-[#FEDB7A]">{p.name || 'भक्त'}</h3>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-[#C8B6D8]/75">
                    <MapPin className="h-3 w-3 text-[#E9A832]" />
                    {p.city || 'भारत'} • {new Date(p.createdAt).toLocaleDateString('en-IN')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(p._id)}
                  className="rounded-lg p-1.5 text-rose-300 hover:bg-rose-500/20"
                  title="Delete prayer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm text-white/90">{p.prayer}</p>
              <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <Heart className="h-3.5 w-3.5" /> {p.likesCount || 0} तथास्तु / ॐ
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PrayerWallAdminPage;
