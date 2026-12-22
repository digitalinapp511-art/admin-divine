import api from './api';
import { categoryService } from './categoryService';
import { encodePathSegment } from '../utils/security';

export const normalizeSubcategory = (sub = {}, mainCategoryName = '') => {
  const categoryId = typeof sub.category === 'object' ? sub.category?._id : sub.category;
  const categoryName =
    mainCategoryName ||
    (typeof sub.category === 'object' ? sub.category?.title || sub.category?.name : '') ||
    '';

  return {
    ...sub,
    title: sub.title || sub.name || '',
    categoryId: categoryId || '',
    categoryName,
    imageUrl: sub.image?.url || sub.imageUrl || '',
  };
};

export const subcategoryService = {
  getByCategory: async (categoryId, mainCategoryName = '') => {
    const { data } = await api.get(`/subcategories/category/${encodePathSegment(categoryId)}`);
    const resolvedName = data?.mainCategory || mainCategoryName;
    const raw = data?.subcategories || data?.data || [];
    const subcategories = raw.map((item) => normalizeSubcategory(item, resolvedName));
    return {
      ...data,
      mainCategory: resolvedName,
      total: data?.total ?? subcategories.length,
      subcategories,
    };
  },

  getAll: async (existingCategories = null) => {
    const categories = existingCategories
      ? existingCategories
      : (await categoryService.getAll()).categories || [];

    if (categories.length === 0) {
      return { total: 0, subcategories: [] };
    }

    const results = await Promise.allSettled(
      categories.map((cat) => subcategoryService.getByCategory(cat._id, cat.title || cat.name))
    );

    const subcategories = [];
    results.forEach((res) => {
      if (res.status === 'fulfilled' && Array.isArray(res.value?.subcategories)) {
        subcategories.push(...res.value.subcategories);
      }
    });

    subcategories.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    return {
      total: subcategories.length,
      subcategories,
    };
  },

  create: async (payload) => {
    const { data } = await api.post('/subcategories', payload);
    return data;
  },

  update: async (id, payload) => {
    const { data } = await api.put(`/subcategories/${encodePathSegment(id)}`, payload);
    return data;
  },

  remove: async (id) => {
    const { data } = await api.delete(`/subcategories/${encodePathSegment(id)}`);
    return data;
  },
};
