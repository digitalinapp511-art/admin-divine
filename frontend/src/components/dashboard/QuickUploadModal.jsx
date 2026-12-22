import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import WallpaperForm from '../wallpapers/WallpaperForm';
import RingtoneForm from '../ringtones/RingtoneForm';
import { wallpaperService } from '../../services/wallpaperService';
import { ringtoneService } from '../../services/ringtoneService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const QuickUploadModal = ({ mode, onClose, onSuccess }) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (!mode) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !isSubmitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, isSubmitting, onClose]);

  if (!mode) return null;

  const isWallpaper = mode === 'wallpaper';

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    setUploadProgress(0);
    try {
      const progressHandler = (evt) => {
        if (evt.total) {
          setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      };

      if (isWallpaper) {
        await wallpaperService.create(formData, progressHandler);
        toast.success('Wallpaper uploaded and published successfully!');
      } else {
        await ringtoneService.create(formData, progressHandler);
        toast.success('Ringtone uploaded and published successfully!');
      }

      onSuccess?.();
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err, `Failed to upload ${mode}.`));
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="divine-card animate-fade-in-up max-h-[92vh] w-full max-w-5xl overflow-y-auto border-[#E9A832]/30">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E9A832]/15 bg-[#261139]/95 px-6 py-4 backdrop-blur-md">
          <div>
            <h2 className="text-lg font-bold text-white">
              {isWallpaper ? 'Quick Upload Wallpaper' : 'Quick Upload Ringtone'}
            </h2>
            <p className="text-xs text-[#C8B6D8]/80">
              {isWallpaper
                ? 'Directly upload sacred artwork to Cloudinary'
                : 'Directly upload devotional audio with cover image'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-1.5 text-[#C8B6D8] transition hover:bg-white/10 hover:text-white disabled:opacity-50"
            aria-label="Close quick upload modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {isWallpaper ? (
            <WallpaperForm
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
              uploadProgress={uploadProgress}
              onCancel={onClose}
            />
          ) : (
            <RingtoneForm
              onSubmit={handleSubmit}
              isSubmitting={isSubmitting}
              uploadProgress={uploadProgress}
              onCancel={onClose}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default QuickUploadModal;
