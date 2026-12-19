import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import RingtoneForm from '../components/ringtones/RingtoneForm';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { ringtoneService } from '../services/ringtoneService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const EditRingtonePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [ringtone, setRingtone] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    ringtoneService
      .getById(id)
      .then((rtRes) => {
        if (!mounted) return;
        setRingtone(rtRes.ringtone || rtRes.data || rtRes);
      })
      .catch((err) => {
        if (!mounted) return;
        toast.error(extractErrorMessage(err, 'Failed to load ringtone details.'));
        navigate('/ringtones');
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
      await ringtoneService.update(id, formData, (evt) => {
        if (evt.total) {
          setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      });
      toast.success('Ringtone updated successfully!');
      navigate('/ringtones');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update ringtone.'));
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/ringtones"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#C8B6D8] transition hover:text-[#FEDB7A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Ringtones
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading ringtone details..." />
      ) : (
        <RingtoneForm
          initialData={ringtone}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          uploadProgress={uploadProgress}
          submitLabel="Update Ringtone"
          onCancel={() => navigate('/ringtones')}
        />
      )}
    </div>
  );
};

export default EditRingtonePage;
