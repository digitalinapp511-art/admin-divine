import React from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Eye, Image as ImageIcon, Trash2 } from 'lucide-react';
import { formatDate } from '../../utils/formatters';
import { safeMediaUrl } from '../../utils/security';

const WallpaperTable = ({
  wallpapers = [],
  onView,
  onDelete,
}) => {
  return (
    <div className="divine-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-[#E9A832]/15 bg-[#1A0B26]/65 text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
              <th className="px-5 py-3.5">Thumbnail</th>
              <th className="px-5 py-3.5">Title</th>
              <th className="px-5 py-3.5">Category</th>
              <th className="px-5 py-3.5">Upload Date</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/5">
            {wallpapers.map((item) => {
              const safeImg = safeMediaUrl(item.thumbnailUrl || item.imageUrl);
              return (
                <tr
                  key={item._id}
                  className="transition-colors hover:bg-white/[0.03]"
                >
                  <td className="px-5 py-3.5">
                    <button
                      type="button"
                      onClick={() => onView(item)}
                      className="group relative block h-14 w-12 overflow-hidden rounded-xl border border-[#E9A832]/25 bg-[#1A0B26]"
                      title="Preview wallpaper"
                    >
                      {safeImg ? (
                        <img
                          src={safeImg}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#C8B6D8]/45">
                          <ImageIcon className="h-5 w-5" />
                        </div>
                      )}
                    </button>
                  </td>

                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-white">{item.title}</p>
                    {item.image?.public_id && (
                      <p className="mt-0.5 truncate max-w-[300px] text-xs text-[#C8B6D8]/65">
                        {item.image.public_id}
                      </p>
                    )}
                  </td>

                  <td className="px-5 py-3.5 text-xs">
                    {item.categoryName ? (
                      <span className="inline-flex rounded-full border border-[#E9A832]/30 bg-[#E9A832]/15 px-2.5 py-0.5 font-semibold text-[#FEDB7A]">
                        {item.categoryName}
                      </span>
                    ) : (
                      <span className="text-[#C8B6D8]/50">Uncategorized</span>
                    )}
                  </td>

                  <td className="px-5 py-3.5 text-xs text-[#C8B6D8]">
                    {formatDate(item.createdAt)}
                  </td>

                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onView(item)}
                        className="rounded-lg border border-white/10 bg-white/5 p-2 text-[#C8B6D8] transition hover:border-[#E9A832]/40 hover:text-[#FEDB7A]"
                        title="View wallpaper"
                        aria-label={`View ${item.title}`}
                      >
                        <Eye className="h-4 w-4" />
                      </button>

                      <Link
                        to={`/wallpapers/edit/${encodeURIComponent(item._id)}`}
                        className="rounded-lg border border-white/10 bg-white/5 p-2 text-[#C8B6D8] transition hover:border-[#E9A832]/40 hover:text-[#FEDB7A]"
                        title="Edit wallpaper"
                        aria-label={`Edit ${item.title}`}
                      >
                        <Edit3 className="h-4 w-4" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        className="rounded-lg border border-rose-400/20 bg-rose-500/10 p-2 text-rose-300 transition hover:border-rose-400/50 hover:bg-rose-500/20"
                        title="Delete wallpaper"
                        aria-label={`Delete ${item.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default WallpaperTable;
