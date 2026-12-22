import api, { isMockApiEnabled } from './api';
import { mockApi } from './mockStore';
import { encodePathSegment } from '../utils/security';

export const normalizeCategory = (cat = {}) => ({
  ...cat,
  title: cat.title || cat.name || '',
  name: cat.title || cat.name || '',
  imageUrl: cat.image?.url || cat.imageUrl || '',
});

export const categoryService = {
  getAll: async (type) => {
    if (isMockApiEnabled()) {
      return mockApi.getCategories(type);
    }
    const { data } = await api.get('/categories');
    const raw = data?.categories || data?.data || [];
    const categories = raw.map(normalizeCategory);
    return {
      ...data,
      total: data?.total ?? categories.length,
      categories,
    };
  },

  create: async (payload) => {
    if (isMockApiEnabled()) {
      return mockApi.createCategory(payload);
    }
    const { data } = await api.post('/categories', payload);
    return data;
  },

  update: async (id, payload) => {
    if (isMockApiEnabled()) {
      return mockApi.updateCategory(id, payload);
    }
    const { data } = await api.put(`/categories/${encodePathSegment(id)}`, payload);
    return data;
  },

  remove: async (id) => {
    if (isMockApiEnabled()) {
      return mockApi.deleteCategory(id);
    }
    const { data } = await api.delete(`/categories/${encodePathSegment(id)}`);
    return data;
  },
};
