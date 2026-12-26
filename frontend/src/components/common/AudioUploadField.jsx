import React, { useRef, useState } from 'react';
import { Loader2, Music2, Trash2, UploadCloud } from 'lucide-react';
import { uploadService } from '../../services/newFeaturesService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const MAX_AUDIO_BYTES = 25 * 1024 * 1024; // 25 MB

const isAudioFile = (file) => {
  if (!file) return false;
  if (file.type && file.type.startsWith('audio/')) return true;
  return /\.(mp3|wav|m4a|ogg|aac|flac)$/i.test(file.name || '');
};

const AudioUploadField = ({
  value = '',
  onChange,
  onUploadingChange,
  label = 'Upload MP3 Audio',
  helperText = 'MP3 / WAV / M4A (Max 25 MB)',
  className = '',
}) => {
  const { toast } = useToast();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const setBusy = (state) => {
    setUploading(state);
    if (typeof onUploadingChange === 'function') {
      onUploadingChange(state);
    }
  };

  const handleFile = async (file) => {
    if (!file) return;
    if (!isAudioFile(file)) {
      toast.error('Please select a valid audio file (MP3, WAV, M4A, OGG).');
      return;
    }
    if (file.size > MAX_AUDIO_BYTES) {
      toast.error('Audio size must be 25 MB or smaller.');
      return;
    }

    setBusy(true);
    try {
      const url = await uploadService.uploadAudio(file);
      onChange(url);
      toast.success('MP3 audio uploaded successfully!');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to upload MP3 audio'));
    } finally {
      setBusy(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const onInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  return (
    <div className={className}>
      <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#FEDB7A]/90">
        <Music2 className="h-3.5 w-3.5 text-[#E9A832]" />
        {label}
      </label>

      <input
        ref={inputRef}
        type="file"
        accept=".mp3,.wav,.m4a,.ogg,.aac,audio/mpeg,audio/mp3,audio/*"
        onChange={onInputChange}
        className="hidden"
      />

      {value ? (
        <div className="space-y-2 rounded-xl border border-[#E9A832]/30 bg-black/25 p-3">
          <audio src={value} controls preload="metadata" className="h-9 w-full" />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-300">
              {uploading ? 'Uploading new MP3...' : 'MP3 uploaded'}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9A832]/35 bg-[#E9A832]/15 px-3 py-1 text-xs font-semibold text-[#FEDB7A] hover:bg-[#E9A832]/25 disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <UploadCloud className="h-3.5 w-3.5" />
                )}
                Change MP3
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/25 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`flex w-full items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-3 text-xs sm:text-sm transition ${
            dragging
              ? 'border-[#FEDB7A] bg-[#E9A832]/15 text-[#FEDB7A]'
              : 'border-[#E9A832]/35 bg-black/25 text-[#C8B6D8] hover:border-[#E9A832]/70 hover:bg-black/35 hover:text-[#FEDB7A]'
          } disabled:opacity-60`}
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[#E9A832]" />
              <span>Uploading MP3 to Cloudinary...</span>
            </>
          ) : (
            <>
              <UploadCloud className="h-4 w-4 text-[#E9A832]" />
              <span>Click or drag MP3 audio</span>
              <span className="hidden text-[11px] text-[#C8B6D8]/60 sm:inline">
                ({helperText})
              </span>
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default AudioUploadField;
