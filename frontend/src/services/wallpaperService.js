import api, { isMockApiEnabled } from './api';
import { mockApi } from './mockStore';
import { encodePathSegment } from '../utils/security';

export const normalizeWallpaper = (item = {}) => {
  const catObj = item.category && typeof item.category === 'object' ? item.category : null;
  const categoryId = catObj?._id || (typeof item.category === 'string' ? item.category : '') || item.categoryId || '';
  const categoryName = catObj?.title || catObj?.name || item.categoryName || '';

  return {
    ...item,
    title: item.title || '',
    categoryId,
    categoryName,
    imageUrl: item.image?.url || item.imageUrl || '',
    thumbnailUrl: item.thumbnailUrl || item.image?.url || item.imageUrl || '',
  };
};

export const wallpaperService = {
  getAll: async (params = {}) => {
    if (isMockApiEnabled()) {
      return mockApi.getWallpapers(params);
    }

    const { page = 1, limit = 10, search = '' } = params;
    const { data } = await api.get('/wallpapers');
    const raw = data?.wallpapers || data?.data || [];
    let list = raw.map(normalizeWallpaper);

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          (item.categoryName || '').toLowerCase().includes(q)
      );
    }

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
    const start = (safePage - 1) * limit;
    const paginated = list.slice(start, start + limit);

    return {
      ...data,
      wallpapers: paginated,
      allWallpapers: list,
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
      return mockApi.getWallpaperById(id);
    }
    const { data } = await api.get(`/wallpapers/${encodePathSegment(id)}`);
    const raw = data?.wallpaper || data?.data || data;
    return {
      ...data,
      wallpaper: normalizeWallpaper(raw),
    };
  },

  create: async (formData, onUploadProgress) => {
    if (isMockApiEnabled()) {
      return mockApi.createWallpaper(formData);
    }
    const { data } = await api.post('/wallpapers', formData, { onUploadProgress });
    return data;
  },

  update: async (id, payload, onUploadProgress) => {
    if (isMockApiEnabled()) {
      return mockApi.updateWallpaper(id, payload);
    }
    const { data } = await api.put(`/wallpapers/${encodePathSegment(id)}`, payload, { onUploadProgress });
    return data;
  },

  remove: async (id) => {
    if (isMockApiEnabled()) {
      return mockApi.deleteWallpaper(id);
    }
    const { data } = await api.delete(`/wallpapers/${encodePathSegment(id)}`);
    return data;
  },
};
