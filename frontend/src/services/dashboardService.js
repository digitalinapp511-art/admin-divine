import { isMockApiEnabled } from './api';
import { mockApi } from './mockStore';
import { wallpaperService } from './wallpaperService';
import { ringtoneService } from './ringtoneService';
import { categoryService } from './categoryService';
import { subcategoryService } from './subcategoryService';
import { sliderService } from './sliderService';
import { mantraService } from './mantraService';

export const dashboardService = {
  getStats: async () => {
    if (isMockApiEnabled()) {
      return mockApi.getDashboardStats();
    }

    const [wpRes, rtRes, catRes, slRes, mnRes] = await Promise.allSettled([
      wallpaperService.getAll({ page: 1, limit: 1000 }),
      ringtoneService.getAll({ page: 1, limit: 1000 }),
      categoryService.getAll(),
      sliderService.getAll(),
      mantraService.getAll(),
    ]);

    const results = [wpRes, rtRes, catRes, slRes, mnRes];
    if (results.every((res) => res.status === 'rejected')) {
      throw results[0].reason || new Error('Failed to reach the Divine Bhakti backend API.');
    }

    const wallpapers =
      wpRes.status === 'fulfilled'
        ? wpRes.value.allWallpapers || wpRes.value.wallpapers || []
        : [];
    const ringtones =
      rtRes.status === 'fulfilled'
        ? rtRes.value.allRingtones || rtRes.value.ringtones || []
        : [];
    const categories =
      catRes.status === 'fulfilled' ? catRes.value.categories || [] : [];
    const sliders =
      slRes.status === 'fulfilled' ? slRes.value.sliders || [] : [];
    const mantras =
      mnRes.status === 'fulfilled' ? mnRes.value.mantras || [] : [];

    let subcategories = [];
    if (categories.length > 0) {
      try {
        const subRes = await subcategoryService.getAll(categories);
        subcategories = subRes.subcategories || [];
      } catch {
        subcategories = [];
      }
    }

    return {
      stats: {
        totalWallpapers: wallpapers.length,
        totalRingtones: ringtones.length,
        totalCategories: categories.length,
        totalSubcategories: subcategories.length,
        totalSliders: sliders.length,
        totalMantras: mantras.length,
      },
      categories: {
        total: categories.length,
        list: categories,
      },
      recentWallpapers: wallpapers.slice(0, 5),
      recentRingtones: ringtones.slice(0, 5),
      recentSliders: sliders.slice(0, 5),
      recentMantras: mantras.slice(0, 5),
    };
  },
};
