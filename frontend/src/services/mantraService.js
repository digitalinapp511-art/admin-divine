import api from './api';
import { encodePathSegment } from '../utils/security';

export const normalizeMantra = (item = {}) => ({
  ...item,
  title: item.title || '',
  mantra: item.mantra || '',
});

export const mantraService = {
  getAll: async () => {
    const { data } = await api.get('/mantras');
    const raw = data?.mantras || data?.data || [];
    const mantras = raw.map(normalizeMantra);
    return {
      ...data,
      total: data?.total ?? mantras.length,
      mantras,
    };
  },

  getById: async (id) => {
    const { data } = await api.get(`/mantras/${encodePathSegment(id)}`);
    const raw = data?.mantra || data?.data || data;
    return {
      ...data,
      mantra: normalizeMantra(raw),
    };
  },

  create: async ({ title, mantra }) => {
    const { data } = await api.post('/mantras', { title, mantra });
    return data;
  },

  update: async (id, { title, mantra }) => {
    const { data } = await api.put(`/mantras/${encodePathSegment(id)}`, { title, mantra });
    return data;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/mantras/${encodePathSegment(id)}`);
    return data;
  },
};
