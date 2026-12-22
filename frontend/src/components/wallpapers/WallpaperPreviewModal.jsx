import React, { useEffect } from 'react';
import { Calendar, Edit3, ExternalLink, Image as ImageIcon, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/formatters';
import { safeHttpUrl, safeMediaUrl } from '../../utils/security';

const WallpaperPreviewModal = ({ wallpaper, onClose }) => {
  useEffect(() => {
    if (!wallpaper) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [wallpaper, onClose]);

  if (!wallpaper) return null;

  const safeImg = safeMediaUrl(wallpaper.imageUrl);
  const safeExternal = safeHttpUrl(wallpaper.imageUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="divine-card animate-fade-in-up max-h-[90vh] w-full max-w-3xl overflow-y-auto border-[#E9A832]/30">
        <div className="flex items-center justify-between border-b border-[#E9A832]/15 px-6 py-4">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold text-white">{wallpaper.title}</h3>
            <p className="text-xs text-[#FEDB7A]">Divine Bhakti Wallpaper</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#C8B6D8] transition hover:bg-white/10 hover:text-white"
            aria-label="Close preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-12">
          <div className="md:col-span-7 overflow-hidden rounded-2xl border border-[#E9A832]/20 bg-[#12071B]">
            {safeImg && (
              <img
                src={safeImg}
                alt={wallpaper.title}
                className="max-h-[420px] w-full object-contain"
              />
            )}
          </div>

          <div className="flex flex-col justify-between space-y-4 md:col-span-5">
            <div className="space-y-4">
              {wallpaper.image?.public_id && (
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C8B6D8]/70">
                    <ImageIcon className="h-3.5 w-3.5 text-[#E9A832]" /> Cloudinary ID
                  </p>
                  <p className="mt-1 break-all rounded-lg border border-white/10 bg-[#1A0B26]/70 px-3 py-2 font-mono text-xs text-[#FEDB7A]">
                    {wallpaper.image.public_id}
                  </p>
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-[#C8B6D8]">
                <Calendar className="h-4 w-4 text-[#E9A832]" />
                <span>Uploaded on {formatDate(wallpaper.createdAt)}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 border-t border-white/10 pt-4">
              {safeExternal && (
                <a
                  href={safeExternal}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary flex-1"
                >
                  <ExternalLink className="h-4 w-4" />
                  Open Full
                </a>
              )}
              <Link
                to={`/wallpapers/edit/${encodeURIComponent(wallpaper._id)}`}
                onClick={onClose}
                className="btn-gold flex-1"
              >
                <Edit3 className="h-4 w-4" />
                Edit
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WallpaperPreviewModal;
