import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import WallpaperForm from '../components/wallpapers/WallpaperForm';
import { wallpaperService } from '../services/wallpaperService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const AddWallpaperPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    setUploadProgress(0);
    try {
      await wallpaperService.create(formData, (evt) => {
        if (evt.total) {
          setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      });
      toast.success('Wallpaper uploaded and saved successfully!');
      navigate('/wallpapers');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save wallpaper.'));
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link
          to="/wallpapers"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#C8B6D8] transition hover:text-[#FEDB7A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Wallpapers
        </Link>
      </div>

      <WallpaperForm
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        uploadProgress={uploadProgress}
        submitLabel="Save Wallpaper"
        onCancel={() => navigate('/wallpapers')}
      />
    </div>
  );
};

export default AddWallpaperPage;
