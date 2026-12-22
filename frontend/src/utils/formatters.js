export const formatDate = (dateValue) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDurationSeconds = (seconds) => {
  if (seconds === undefined || seconds === null || Number.isNaN(Number(seconds))) {
    return '0:00';
  }
  const total = Math.max(0, Math.floor(Number(seconds)));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const formatFileSize = (bytes) => {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const val = bytes / Math.pow(1024, i);
  return `${val.toFixed(i === 0 ? 0 : 2)} ${units[i]}`;
};

export const ALLOWED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
export const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'];
export const ALLOWED_AUDIO_EXTENSIONS = ['mp3', 'm4a', 'wav'];
export const ALLOWED_AUDIO_MIMES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/x-m4a',
  'audio/m4a',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
];
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_AUDIO_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

const getFileExtension = (fileName) => {
  if (typeof fileName !== 'string') return '';
  const dotIndex = fileName.lastIndexOf('.');
  if (dotIndex <= 0 || dotIndex === fileName.length - 1) return '';
  return fileName.slice(dotIndex + 1).toLowerCase();
};

export const validateImageFile = (file) => {
  if (!file) return 'Please select an image file.';
  if (file.size <= 0) return 'Selected image file is empty.';
  const ext = getFileExtension(file.name);
  if (!ALLOWED_IMAGE_EXTENSIONS.includes(ext)) {
    return 'Unsupported image format. Please upload JPG, JPEG, PNG, or WEBP.';
  }
  if (file.type && !ALLOWED_IMAGE_MIMES.includes(file.type.toLowerCase())) {
    return 'Invalid image MIME type. Only JPG, PNG, and WEBP are allowed.';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'Image file exceeds the 10 MB size limit.';
  }
  return null;
};

export const validateAudioFile = (file) => {
  if (!file) return 'Please select an audio file.';
  if (file.size <= 0) return 'Selected audio file is empty.';
  const ext = getFileExtension(file.name);
  if (!ALLOWED_AUDIO_EXTENSIONS.includes(ext)) {
    return 'Unsupported audio format. Please upload MP3, M4A, or WAV.';
  }
  if (file.type && !ALLOWED_AUDIO_MIMES.includes(file.type.toLowerCase())) {
    return 'Invalid audio MIME type. Only MP3, M4A, and WAV are allowed.';
  }
  if (file.size > MAX_AUDIO_SIZE_BYTES) {
    return 'Audio file exceeds the 20 MB size limit.';
  }
  return null;
};
