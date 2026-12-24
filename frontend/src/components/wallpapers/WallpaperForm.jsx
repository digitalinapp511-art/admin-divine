import React, { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Save, UploadCloud, X } from 'lucide-react';
import { formatFileSize, validateImageFile } from '../../utils/formatters';
import { safeMediaUrl, verifyFileMagicBytes } from '../../utils/security';
import { categoryService } from '../../services/categoryService';

const WallpaperForm = ({
  initialData = null,
  onSubmit,
  isSubmitting = false,
  uploadProgress = 0,
  submitLabel = 'Save Wallpaper',
  onCancel,
}) => {
  const isEditMode = Boolean(initialData?._id);
  const activeObjectUrlRef = useRef('');

  const [title, setTitle] = useState(initialData?.title || '');
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || '');
  const [categories, setCategories] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(
    safeMediaUrl(initialData?.thumbnailUrl || initialData?.imageUrl || '')
  );
  const [imageDimensions, setImageDimensions] = useState(null);
  const [fileError, setFileError] = useState('');
  const [formError, setFormError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    categoryService
      .getAll()
      .then((res) => setCategories(res?.categories || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setCategoryId(initialData.categoryId || '');
      setPreviewUrl(safeMediaUrl(initialData.thumbnailUrl || initialData.imageUrl || ''));
    }
  }, [initialData]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleSelectedFile = async (file) => {
    setFileError('');
    const err = validateImageFile(file);
    if (err) {
      setFileError(err);
      return;
    }
    const sigErr = await verifyFileMagicBytes(file, 'image');
    if (sigErr) {
      setFileError(sigErr);
      return;
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    const objectUrl = URL.createObjectURL(file);
    activeObjectUrlRef.current = objectUrl;
    setImageFile(file);
    setPreviewUrl(objectUrl);

    const img = new window.Image();
    img.onload = () => {
      if (activeObjectUrlRef.current === objectUrl) {
        setImageDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      }
    };
    img.onerror = () => {
      if (activeObjectUrlRef.current === objectUrl) {
        setImageDimensions(null);
      }
    };
    img.src = objectUrl;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim()) {
      setFormError('Please enter a wallpaper title.');
      return;
    }
    if (!isEditMode && !imageFile) {
      setFileError('Please upload a wallpaper image (JPG, JPEG, PNG, or WEBP).');
      return;
    }

    const formData = new FormData();
    formData.append('title', title.trim());
    if (categoryId) {
      formData.append('category', categoryId);
    }
    if (imageFile) {
      formData.append('image', imageFile);
    }

    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Metadata */}
      <div className="divine-card flex flex-col justify-between space-y-5 p-6 lg:col-span-6">
        <div className="space-y-5">
          {formError && (
            <div className="rounded-xl border border-rose-400/35 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
              {formError}
            </div>
          )}

          <div>
            <label htmlFor="wallpaper-title" className="mb-1.5 block text-sm font-medium text-[#FEDB7A]">
              Wallpaper Title <span className="text-rose-400">*</span>
            </label>
            <input
              id="wallpaper-title"
              type="text"
              maxLength={120}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Sankat Mochan Hanuman"
              className="divine-input"
              required
            />
          </div>

          <div>
            <label htmlFor="wallpaper-category" className="mb-1.5 block text-sm font-medium text-[#FEDB7A]">
              Category (भगवान श्रेणी)
            </label>
            <select
              id="wallpaper-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="divine-input bg-[#1B0B28]"
            >
              <option value="">-- Select Category (Optional) --</option>
              {categories.map((cat) => (
                <option key={cat._id || cat.id} value={cat._id || cat.id}>
                  {cat.title || cat.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-[#C8B6D8]/70">
              All categories added in the Categories section appear here automatically.
            </p>
          </div>

          <div className="rounded-xl border border-[#E9A832]/15 bg-[#1A0B26]/65 p-4 text-xs leading-relaxed text-[#C8B6D8]/85">
            <p className="font-semibold text-[#FEDB7A]">Cloudinary Media Storage</p>
            <p className="mt-1">
              {isEditMode
                ? 'Update the wallpaper title or upload a replacement image. Leaving the image blank keeps the existing Cloudinary artwork.'
                : 'Selected artwork is verified and uploaded to Divine Bhakti Cloudinary storage (JPG, JPEG, PNG, or WEBP up to 10 MB).'}
            </p>
          </div>
        </div>

        <div className="space-y-4 border-t border-white/10 pt-5">
          {isSubmitting && uploadProgress > 0 && (
            <div>
              <div className="mb-1 flex justify-between text-xs text-[#FEDB7A]">
                <span>Uploading wallpaper to Cloudinary...</span>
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

      {/* Right: Image Upload + Live Preview */}
      <div className="divine-card space-y-4 p-6 lg:col-span-6">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium text-[#FEDB7A]">
            Wallpaper Image {!isEditMode && <span className="text-rose-400">*</span>}
          </label>
          {imageDimensions && (
            <span className="text-xs text-[#C8B6D8]">
              {imageDimensions.width} × {imageDimensions.height}px
            </span>
          )}
        </div>

        <label
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) handleSelectedFile(file);
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
            isDragging
              ? 'border-[#FEDB7A] bg-[#E9A832]/15'
              : 'border-[#E9A832]/30 bg-[#1A0B26]/65 hover:border-[#E9A832]/60 hover:bg-[#1A0B26]/85'
          }`}
        >
          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleSelectedFile(file);
              e.target.value = '';
            }}
          />
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E9A832]/15 text-[#FEDB7A]">
            <UploadCloud className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-semibold text-white">
            {imageFile ? imageFile.name : 'Click to upload or drag & drop'}
          </p>
          <p className="mt-1 text-xs text-[#C8B6D8]/75">
            {imageFile
              ? `${formatFileSize(imageFile.size)} • Verified & ready`
              : 'JPG, JPEG, PNG or WEBP (max 10 MB)'}
          </p>
        </label>

        {fileError && <p className="text-xs text-rose-400">{fileError}</p>}

        <div className="relative overflow-hidden rounded-2xl border border-[#E9A832]/20 bg-[#12071B]">
          {previewUrl ? (
            <>
              <img
                src={previewUrl}
                alt="Wallpaper preview"
                className="h-72 w-full object-contain"
              />
              {imageFile && (
                <button
                  type="button"
                  onClick={() => {
                    if (previewUrl.startsWith('blob:')) URL.revokeObjectURL(previewUrl);
                    activeObjectUrlRef.current = '';
                    setImageFile(null);
                    setPreviewUrl(safeMediaUrl(initialData?.thumbnailUrl || initialData?.imageUrl || ''));
                    setImageDimensions(null);
                  }}
                  className="absolute right-3 top-3 rounded-lg bg-black/70 p-1.5 text-white hover:bg-black"
                  title="Clear selected image"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </>
          ) : (
            <div className="flex h-64 flex-col items-center justify-center text-[#C8B6D8]/50">
              <ImageIcon className="h-10 w-10" />
              <p className="mt-2 text-xs">Image preview will appear here</p>
            </div>
          )}
        </div>
      </div>
    </form>
  );
};

export default WallpaperForm;
