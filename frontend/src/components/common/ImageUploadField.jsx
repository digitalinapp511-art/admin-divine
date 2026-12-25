import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { uploadService } from '../../services/newFeaturesService';
import { extractErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const ImageUploadField = ({
  value = '',
  onChange,
  onUploadingChange,
  label = 'Upload Image',
  required = false,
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
    if (!file.type || !file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (JPG, PNG, WEBP).');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      toast.error('Image size must be 10 MB or smaller.');
      return;
    }

    setBusy(true);
    try {
      const url = await uploadService.uploadImage(file);
      onChange(url);
      toast.success('Image uploaded successfully!');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to upload image'));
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
        <ImagePlus className="h-3.5 w-3.5 text-[#E9A832]" />
        {label}
        {required && <span className="text-rose-400">*</span>}
      </label>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={onInputChange}
        className="hidden"
      />

      {value ? (
        <div className="flex items-center gap-3 rounded-xl border border-[#E9A832]/30 bg-black/25 p-2.5">
          <img
            src={value}
            alt={label}
            className="h-16 w-16 shrink-0 rounded-lg border border-white/10 object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-emerald-300">
              {uploading ? 'Uploading new image...' : 'Image uploaded'}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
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
                Change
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
          className={`flex w-full items-center justify-center gap-2.5 rounded-xl border border-dashed px-4 py-4 text-sm transition ${
            dragging
              ? 'border-[#FEDB7A] bg-[#E9A832]/15 text-[#FEDB7A]'
              : 'border-[#E9A832]/35 bg-black/25 text-[#C8B6D8] hover:border-[#E9A832]/70 hover:bg-black/35 hover:text-[#FEDB7A]'
          } disabled:opacity-60`}
        >
          {uploading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin text-[#E9A832]" />
              <span>Uploading image...</span>
            </>
          ) : (
            <>
              <UploadCloud className="h-5 w-5 text-[#E9A832]" />
              <span>Click or drag image to upload</span>
              <span className="hidden text-xs text-[#C8B6D8]/60 sm:inline">(Max 10 MB)</span>
            </>
          )}
        </button>
      )}
    </div>
  );
};

export default ImageUploadField;
