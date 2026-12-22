import api, { isMockApiEnabled } from './api';
import { mockApi } from './mockStore';
import { encodePathSegment } from '../utils/security';

export const normalizeRingtone = (item = {}) => ({
  ...item,
  title: item.title || '',
  audioUrl: item.audio?.url || item.audioUrl || '',
  coverImage: item.image?.url || item.coverImage || '',
});

export const ringtoneService = {
  getAll: async (params = {}) => {
    if (isMockApiEnabled()) {
      return mockApi.getRingtones(params);
    }

    const { page = 1, limit = 10, search = '' } = params;
    const { data } = await api.get('/ringtones');
    const raw = data?.ringtones || data?.data || [];
    let list = raw.map(normalizeRingtone);

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((item) => item.title.toLowerCase().includes(q));
    }

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
    const start = (safePage - 1) * limit;
    const paginated = list.slice(start, start + limit);

    return {
      ...data,
      ringtones: paginated,
      allRingtones: list,
      pagination: {
        total,
        page: safePage,
        limit,
        totalPages,
      },
    };
  },

  getById: async (id) => {
    if (isMockApiEnabled()) {
      return mockApi.getRingtoneById(id);
    }
    const { data } = await api.get(`/ringtones/${encodePathSegment(id)}`);
    const raw = data?.ringtone || data?.data || data;
    return {
      ...data,
      ringtone: normalizeRingtone(raw),
    };
  },

  create: async (formData, onUploadProgress) => {
    if (isMockApiEnabled()) {
      return mockApi.createRingtone(formData);
    }
    const { data } = await api.post('/ringtones', formData, { onUploadProgress });
    return data;
  },

  update: async (id, payload, onUploadProgress) => {
    if (isMockApiEnabled()) {
      return mockApi.updateRingtone(id, payload);
    }
    const { data } = await api.put(`/ringtones/${encodePathSegment(id)}`, payload, { onUploadProgress });
    return data;
  },

  remove: async (id) => {
    if (isMockApiEnabled()) {
      return mockApi.deleteRingtone(id);
    }
    const { data } = await api.delete(`/ringtones/${encodePathSegment(id)}`);
    return data;
  },
};
