import React, { useEffect, useState } from 'react';
import { Image as ImageIcon, Loader2, Music, Save, UploadCloud } from 'lucide-react';
import AudioPreviewPlayer from './AudioPreviewPlayer';
import { formatFileSize, validateAudioFile, validateImageFile } from '../../utils/formatters';
import { safeMediaUrl, verifyFileMagicBytes } from '../../utils/security';

const RingtoneForm = ({
  initialData = null,
  onSubmit,
  isSubmitting = false,
  uploadProgress = 0,
  submitLabel = 'Save Ringtone',
  onCancel,
}) => {
  const isEditMode = Boolean(initialData?._id);

  const [title, setTitle] = useState(initialData?.title || '');
  const [audioFile, setAudioFile] = useState(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState(safeMediaUrl(initialData?.audioUrl || ''));
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState(safeMediaUrl(initialData?.coverImage || ''));

  const [audioError, setAudioError] = useState('');
  const [coverError, setCoverError] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setAudioPreviewUrl(safeMediaUrl(initialData.audioUrl || ''));
      setCoverPreviewUrl(safeMediaUrl(initialData.coverImage || ''));
    }
  }, [initialData]);

  useEffect(() => {
    return () => {
      if (audioPreviewUrl && audioPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(audioPreviewUrl);
      }
    };
  }, [audioPreviewUrl]);

  useEffect(() => {
    return () => {
      if (coverPreviewUrl && coverPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(coverPreviewUrl);
      }
    };
  }, [coverPreviewUrl]);

  const handleAudioSelected = async (file) => {
    setAudioError('');
    const err = validateAudioFile(file);
    if (err) {
      setAudioError(err);
      return;
    }
    const sigErr = await verifyFileMagicBytes(file, 'audio');
    if (sigErr) {
      setAudioError(sigErr);
      return;
    }

    if (audioPreviewUrl && audioPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(audioPreviewUrl);
    }
    setAudioFile(file);
    setAudioPreviewUrl(URL.createObjectURL(file));
  };

  const handleCoverSelected = async (file) => {
    setCoverError('');
    const err = validateImageFile(file);
    if (err) {
      setCoverError(err);
      return;
    }
    const sigErr = await verifyFileMagicBytes(file, 'image');
    if (sigErr) {
      setCoverError(sigErr);
      return;
    }

    if (coverPreviewUrl && coverPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(coverPreviewUrl);
    }
    setCoverFile(file);
    setCoverPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Please enter a ringtone title.');
      return;
    }
    if (!isEditMode && !audioFile) {
      setAudioError('Please upload an audio file (MP3, M4A, or WAV).');
      return;
    }
    if (!isEditMode && !coverFile) {
      setCoverError('Please upload a cover image (JPG, JPEG, PNG, or WEBP).');
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());

    if (audioFile) {
      formData.append('audio', audioFile);
    }
    if (coverFile) {
      formData.append('image', coverFile);
    }

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Ringtone details */}
      <div className="divine-card flex flex-col justify-between space-y-5 p-6 lg:col-span-6">
        <div className="space-y-5">
          {formError && (
            <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="ringtone-title" className="mb-1.5 block text-sm font-medium text-[#FEDB7A]">
              Ringtone Title <span className="text-rose-400">*</span>
            </label>
            <input
              id="ringtone-title"
              type="text"
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Om Namah Shivaya Chant"
              className="divine-input"
              required
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-[#FEDB7A]">Audio Preview Player</p>
            <AudioPreviewPlayer
              src={audioPreviewUrl}
              title={audioFile?.name || title || 'Selected Audio Track'}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#E9A832]/15 bg-[#1A0B26]/65 p-4 text-xs leading-relaxed text-[#C8B6D8]/85">
          <p className="font-semibold text-[#FEDB7A]">Cloudinary Media Storage</p>
          <p className="mt-1">
            {isEditMode
              ? 'Leave audio or cover image empty to keep the existing files on Cloudinary.'
              : 'Both the devotional audio file and cover image are signature-verified and uploaded to Cloudinary.'}
          </p>
        </div>
      </div>

      {/* Right: Audio + Cover Image Uploaders */}
      <div className="divine-card flex flex-col justify-between space-y-5 p-6 lg:col-span-6">
        <div className="space-y-5">
          {/* Audio File Upload */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#FEDB7A]">
              Upload Audio File {!isEditMode && <span className="text-rose-400">*</span>}
            </label>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#E9A832]/30 bg-[#1A0B26]/65 p-5 text-center transition hover:border-[#E9A832]/60 hover:bg-[#1A0B26]/85">
              <input
                type="file"
                accept=".mp3,.m4a,.wav,audio/mpeg,audio/mp4,audio/wav,audio/x-wav,audio/x-m4a"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleAudioSelected(file);
                  e.target.value = '';
                }}
              />
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F6A23B]/15 text-[#FEDB7A]">
                <Music className="h-5 w-5" />
              </div>
              <p className="mt-2.5 text-sm font-semibold text-white">
                {audioFile ? audioFile.name : 'Choose devotional audio file'}
              </p>
              <p className="mt-1 text-xs text-[#C8B6D8]/75">
                {audioFile
                  ? `${formatFileSize(audioFile.size)} • Verified & ready`
                  : 'MP3, M4A or WAV (max 20 MB)'}
              </p>
            </label>
            {audioError && <p className="mt-2 text-xs text-rose-400">{audioError}</p>}
          </div>

          {/* Cover Image Upload */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#FEDB7A]">
              Cover Image {!isEditMode && <span className="text-rose-400">*</span>}
            </label>
            <div className="flex items-start gap-4">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[#E9A832]/25 bg-[#1A0B26]">
                {coverPreviewUrl ? (
                  <img
                    src={coverPreviewUrl}
                    alt="Ringtone cover preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center text-[#C8B6D8]/50">
                    <ImageIcon className="h-6 w-6" />
                    <span className="mt-1 text-[10px]">No Cover</span>
                  </div>
                )}
              </div>

              <label className="flex flex-1 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#E9A832]/30 bg-[#1A0B26]/65 px-4 py-5 text-center transition hover:border-[#E9A832]/60">
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleCoverSelected(file);
                    e.target.value = '';
                  }}
                />
                <UploadCloud className="h-5 w-5 text-[#FEDB7A]" />
                <span className="mt-1.5 text-xs font-semibold text-white">
                  {coverFile ? coverFile.name : 'Upload Cover Art'}
                </span>
                <span className="mt-0.5 text-[11px] text-[#C8B6D8]/70">
                  JPG, PNG, WEBP {isEditMode ? '(optional)' : '(required)'}
                </span>
              </label>
            </div>
            {coverError && <p className="mt-2 text-xs text-rose-400">{coverError}</p>}
          </div>
        </div>

        {/* Upload progress & submit */}
        <div className="space-y-4 border-t border-white/10 pt-5">
          {isSubmitting && uploadProgress > 0 && (
            <div>
              <div className="mb-1 flex justify-between text-xs text-[#FEDB7A]">
                <span>Uploading audio &amp; cover to Cloudinary...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#1A0B26]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#E9A832] to-[#FEDB7A] transition-all duration-200"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                disabled={isSubmitting}
                className="btn-secondary"
              >
                Cancel
              </button>
            )}
            <button type="submit" disabled={isSubmitting} className="btn-gold flex-1 sm:flex-none">
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {submitLabel}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default RingtoneForm;
