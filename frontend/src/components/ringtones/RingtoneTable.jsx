import React from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Music, Pause, Play, Trash2 } from 'lucide-react';
import { formatDate } from '../../utils/formatters';
import { safeMediaUrl } from '../../utils/security';

const RingtoneTable = ({
  ringtones = [],
  currentTrack,
  isPlaying,
  onPlayToggle,
  onDelete,
}) => {
  return (
    <div className="divine-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-[#E9A832]/15 bg-[#1A0B26]/65 text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
              <th className="px-5 py-3.5">Cover Image</th>
              <th className="px-5 py-3.5">Ringtone Title</th>
              <th className="px-5 py-3.5">Upload Date</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/5">
            {ringtones.map((item) => {
              const isCurrent = currentTrack?._id === item._id;
              const playingThis = isCurrent && isPlaying;

              return (
                <tr key={item._id} className="transition-colors hover:bg-white/[0.03]">
                  <td className="px-5 py-3.5">
                    {safeMediaUrl(item.coverImage) ? (
                      <img
                        src={safeMediaUrl(item.coverImage)}
                        alt={item.title}
                        className="h-12 w-12 rounded-xl border border-[#E9A832]/25 object-cover bg-[#1A0B26]"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E9A832]/25 bg-gradient-to-br from-[#3D1D56] to-[#1A0B26]">
                        <Music className="h-5 w-5 text-[#FEDB7A]" />
                      </div>
                    )}
                  </td>

                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-white">{item.title}</p>
                    {item.audio?.public_id && (
                      <p className="mt-0.5 max-w-[300px] truncate text-xs text-[#C8B6D8]/65">
                        {item.audio.public_id}
                      </p>
                    )}
                  </td>

                  <td className="px-5 py-3.5 text-xs text-[#C8B6D8]">
                    {formatDate(item.createdAt)}
                  </td>

                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onPlayToggle(item)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                          playingThis
                            ? 'border-[#FEDB7A]/60 bg-[#E9A832]/25 text-[#FEDB7A]'
                            : 'border-[#E9A832]/30 bg-[#E9A832]/10 text-[#FEDB7A] hover:bg-[#E9A832]/20'
                        }`}
                        title={playingThis ? 'Pause Audio' : 'Play Audio'}
                        aria-label={playingThis ? `Pause ${item.title}` : `Play ${item.title}`}
                      >
                        {playingThis ? (
                          <Pause className="h-3.5 w-3.5 fill-current" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current" />
                        )}
                        <span>{playingThis ? 'Pause' : 'Play'}</span>
                      </button>

                      <Link
                        to={`/ringtones/edit/${encodeURIComponent(item._id)}`}
                        className="rounded-lg border border-white/10 bg-white/5 p-2 text-[#C8B6D8] transition hover:border-[#E9A832]/40 hover:text-[#FEDB7A]"
                        title="Edit ringtone"
                        aria-label={`Edit ${item.title}`}
                      >
                        <Edit3 className="h-4 w-4" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        className="rounded-lg border border-rose-400/20 bg-rose-500/10 p-2 text-rose-300 transition hover:border-rose-400/50 hover:bg-rose-500/20"
                        title="Delete ringtone"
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

export default RingtoneTable;
