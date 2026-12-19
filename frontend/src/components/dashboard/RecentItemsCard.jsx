import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen, Image, Layers, Music } from 'lucide-react';
import { formatDate } from '../../utils/formatters';
import { safeMediaUrl } from '../../utils/security';

const RecentItemsCard = ({ title, viewAllLink, addLink, type, items = [] }) => {
  const isWallpaper = type === 'wallpaper';
  const isRingtone = type === 'ringtone';
  const isSlider = type === 'slider';
  const isMantra = type === 'mantra';

  const renderIcon = () => {
    if (isWallpaper) return <Image className="h-4 w-4" />;
    if (isRingtone) return <Music className="h-4 w-4" />;
    if (isSlider) return <Layers className="h-4 w-4" />;
    return <BookOpen className="h-4 w-4" />;
  };

  return (
    <div className="divine-card flex flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-[#E9A832]/15 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E9A832]/15 text-[#FEDB7A]">
            {renderIcon()}
          </div>
          <h3 className="text-base font-bold text-white">{title}</h3>
        </div>

        <Link
          to={viewAllLink}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#FEDB7A] transition hover:text-[#E9A832]"
        >
          View All <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-5 py-10 text-center">
          <p className="text-sm font-medium text-[#C8B6D8]">
            No {type}s added yet
          </p>
          <Link
            to={addLink || viewAllLink}
            className="mt-3 text-xs font-semibold text-[#FEDB7A] underline-offset-4 hover:underline"
          >
            Add your first {type}
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-white/5">
          {items.map((item) => {
            const thumb = safeMediaUrl(
              item.thumbnailUrl || item.imageUrl || item.coverImage || item.image?.url || ''
            );

            return (
              <div
                key={item._id}
                className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-white/[0.03]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  {!isMantra && thumb ? (
                    <img
                      src={thumb}
                      alt={item.title}
                      className="h-12 w-12 shrink-0 rounded-xl border border-[#E9A832]/20 object-cover bg-[#1A0B26]"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E9A832]/25 bg-gradient-to-br from-[#3D1D56] to-[#1A0B26] text-[#FEDB7A]">
                      {renderIcon()}
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-1 truncate text-xs text-[#C8B6D8]/75">
                      {isSlider && item.description
                        ? item.description
                        : item.createdAt
                        ? formatDate(item.createdAt)
                        : 'Saved in Divine Bhakti'}
                    </p>
                  </div>
                </div>

                <Link
                  to={viewAllLink}
                  className="shrink-0 rounded-lg border border-[#E9A832]/20 bg-[#1A0B26]/70 px-2.5 py-1 text-[11px] font-medium text-[#FEDB7A] transition hover:border-[#E9A832]/50"
                >
                  Manage
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RecentItemsCard;
