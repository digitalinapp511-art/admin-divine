import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ImagePlus, Music, Sparkles, UploadCloud } from 'lucide-react';

const QuickUploadPanel = ({ onQuickWallpaper, onQuickRingtone }) => {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Quick Upload Wallpaper */}
      <div className="divine-card-hover relative overflow-hidden p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#E9A832]/10 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-[#E9A832]/35 bg-gradient-to-br from-[#E9A832]/25 to-[#311646] shadow-gold">
              <ImagePlus className="h-6 w-6 text-[#FEDB7A]" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E9A832]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#FEDB7A]">
                <Sparkles className="h-3 w-3" /> Quick Upload Wallpaper
              </div>
              <h3 className="mt-1.5 text-base font-bold text-white">
                Publish Sacred Wallpaper
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#C8B6D8]/80">
                Upload JPG, PNG or WEBP artwork directly to Cloudinary with instant thumbnail preview.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
            <button type="button" onClick={onQuickWallpaper} className="btn-gold w-full sm:w-auto">
              <UploadCloud className="h-4 w-4" />
              Quick Upload
            </button>
            <Link
              to="/wallpapers/add"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#FEDB7A]/85 hover:text-[#FEDB7A]"
            >
              Full Editor <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Quick Upload Ringtone */}
      <div className="divine-card-hover relative overflow-hidden p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#F6A23B]/10 blur-2xl" />
        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-[#F6A23B]/35 bg-gradient-to-br from-[#F6A23B]/25 to-[#311646] shadow-gold">
              <Music className="h-6 w-6 text-[#FEDB7A]" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F6A23B]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#FEDB7A]">
                <Sparkles className="h-3 w-3" /> Quick Upload Ringtone
              </div>
              <h3 className="mt-1.5 text-base font-bold text-white">
                Publish Devotional Ringtone
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#C8B6D8]/80">
                Upload MP3, M4A or WAV audio with live playback preview and cover image.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
            <button type="button" onClick={onQuickRingtone} className="btn-gold w-full sm:w-auto">
              <UploadCloud className="h-4 w-4" />
              Quick Upload
            </button>
            <Link
              to="/ringtones/add"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#FEDB7A]/85 hover:text-[#FEDB7A]"
            >
              Full Editor <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickUploadPanel;
