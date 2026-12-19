import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import RingtoneForm from '../components/ringtones/RingtoneForm';
import { ringtoneService } from '../services/ringtoneService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const AddRingtonePage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleSubmit = async (formData) => {
    setIsSubmitting(true);
    setUploadProgress(0);
    try {
      await ringtoneService.create(formData, (evt) => {
        if (evt.total) {
          setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
        }
      });
      toast.success('Ringtone uploaded and saved successfully!');
      navigate('/ringtones');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save ringtone.'));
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

      <RingtoneForm
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        uploadProgress={uploadProgress}
        submitLabel="Save Ringtone"
        onCancel={() => navigate('/ringtones')}
      />
    </div>
  );
};

export default AddRingtonePage;
