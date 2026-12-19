import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import WallpaperForm from '../components/wallpapers/WallpaperForm';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { wallpaperService } from '../services/wallpaperService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const EditWallpaperPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [wallpaper, setWallpaper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    wallpaperService
      .getById(id)
      .then((wpRes) => {
        if (!mounted) return;
        setWallpaper(wpRes.wallpaper || wpRes.data || wpRes);
      })
      .catch((err) => {
        if (!mounted) return;
        toast.error(extractErrorMessage(err, 'Failed to load wallpaper details.'));
        navigate('/wallpapers');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id, navigate, toast]);

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    setUploadProgress(0);
    try {
      await wallpaperService.update(id, formData, (evt) => {
        if (evt.total) {
          setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      });
      toast.success('Wallpaper updated successfully!');
      navigate('/wallpapers');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update wallpaper.'));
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

      {loading ? (
        <LoadingSpinner label="Loading wallpaper details..." />
      ) : (
        <WallpaperForm
          initialData={wallpaper}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          uploadProgress={uploadProgress}
          submitLabel="Update Wallpaper"
          onCancel={() => navigate('/wallpapers')}
        />
      )}
    </div>
  );
};

export default EditWallpaperPage;
