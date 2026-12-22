import api from './api';
import { encodePathSegment } from '../utils/security';

export const normalizeSlider = (slider = {}) => ({
  ...slider,
  title: slider.title || '',
  description: slider.description || '',
  imageUrl: slider.image?.url || slider.imageUrl || '',
});

export const sliderService = {
  getAll: async () => {
    const { data } = await api.get('/sliders');
    const raw = data?.sliders || data?.data || [];
    const sliders = raw.map(normalizeSlider);
    return {
      ...data,
      total: data?.total ?? sliders.length,
      sliders,
    };
  },

  getById: async (id) => {
    const { data } = await api.get(`/sliders/${encodePathSegment(id)}`);
    const raw = data?.slider || data?.data || data;
    return {
      ...data,
      slider: normalizeSlider(raw),
    };
  },

  create: async (formData, onUploadProgress) => {
    const { data } = await api.post('/sliders', formData, { onUploadProgress });
    return data;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/sliders/${encodePathSegment(id)}`);
    return data;
  },
};
