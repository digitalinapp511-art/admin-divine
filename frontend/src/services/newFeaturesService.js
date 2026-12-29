import api from './api';
import { encodePathSegment } from '../utils/security';

export const uploadService = {
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post('/upload', formData);
    const url = data?.file?.url || data?.url || '';
    if (!url) {
      throw new Error(data?.message || 'Upload succeeded but no image URL was returned');
    }
    return url;
  },
  uploadVideo: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post('/upload', formData, { timeout: 180000 });
    const url = data?.file?.url || data?.url || '';
    if (!url) {
      throw new Error(data?.message || 'Upload succeeded but no video URL was returned');
    }
    return url;
  },
  uploadAudio: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post('/upload', formData, { timeout: 120000 });
    const url = data?.file?.url || data?.url || '';
    if (!url) {
      throw new Error(data?.message || 'Upload succeeded but no audio URL was returned');
    }
    return url;
  },
};

export const posterService = {
  getAll: async (category = '') => {
    const query = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    const { data } = await api.get(`/posters${query}`);
    return data?.posters || data?.data || [];
  },
  create: async (payload) => {
    const { data } = await api.post('/posters', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/posters/${encodePathSegment(id)}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/posters/${encodePathSegment(id)}`);
    return data;
  },
};

export const statusReelService = {
  getAll: async (deity = '') => {
    const query = deity && deity !== 'All' ? `?deity=${encodeURIComponent(deity)}` : '';
    const { data } = await api.get(`/status-reels${query}`);
    return data?.reels || data?.data || [];
  },
  create: async (payload) => {
    const { data } = await api.post('/status-reels', payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/status-reels/${encodePathSegment(id)}`);
    return data;
  },
};

export const templeService = {
  getAll: async (city = '') => {
    const query = city && city !== 'All' ? `?city=${encodeURIComponent(city)}` : '';
    const { data } = await api.get(`/temples${query}`);
    return data?.temples || data?.data || [];
  },
  create: async (payload) => {
    const { data } = await api.post('/temples', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/temples/${encodePathSegment(id)}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/temples/${encodePathSegment(id)}`);
    return data;
  },
};

export const quizService = {
  getQuestions: async (category = '') => {
    const query = category && category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
    const { data } = await api.get(`/quiz/questions${query}`);
    return data?.questions || data?.data || [];
  },
  getLeaderboard: async () => {
    const { data } = await api.get('/quiz/leaderboard');
    return data?.leaderboard || [];
  },
  createQuestion: async (payload) => {
    const { data } = await api.post('/quiz/questions', payload);
    return data;
  },
  removeQuestion: async (id) => {
    const { data } = await api.delete(`/quiz/questions/${encodePathSegment(id)}`);
    return data;
  },
};

export const vratKathaService = {
  getAll: async () => {
    const { data } = await api.get('/vrat-katha');
    return data?.vratKathas || data?.data || [];
  },
  create: async (payload) => {
    const { data } = await api.post('/vrat-katha', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/vrat-katha/${encodePathSegment(id)}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/vrat-katha/${encodePathSegment(id)}`);
    return data;
  },
};

export const balSanskarService = {
  getAll: async (type = '') => {
    const query = type && type !== 'all' ? `?type=${encodeURIComponent(type)}` : '';
    const { data } = await api.get(`/bal-sanskar${query}`);
    return data?.items || data?.data || [];
  },
  create: async (payload) => {
    const { data } = await api.post('/bal-sanskar', payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/bal-sanskar/${encodePathSegment(id)}`);
    return data;
  },
};

export const insightsService = {
  getGlobalJaap: async () => {
    const { data } = await api.get('/jaap/global');
    return data?.globalJaap || null;
  },
  getChoghadiya: async (city = 'दिल्ली') => {
    const { data } = await api.get(`/panchang/choghadiya?city=${encodeURIComponent(city)}`);
    return data;
  },
  getMuhurats: async () => {
    const { data } = await api.get('/panchang/muhurats');
    return data?.muhurats || [];
  },
  calculateKundli: async (payload) => {
    const { data } = await api.post('/panchang/kundli', payload);
    return data;
  },
};

export const supportService = {
  getAll: async ({ status = 'all', category = 'all', search = '' } = {}) => {
    const params = new URLSearchParams();
    if (status && status !== 'all') params.set('status', status);
    if (category && category !== 'all') params.set('category', category);
    if (search && search.trim()) params.set('search', search.trim());
    const qs = params.toString();
    const { data } = await api.get(`/support${qs ? `?${qs}` : ''}`);
    return {
      tickets: data?.tickets || [],
      stats: data?.stats || { total: 0, open: 0, in_progress: 0, resolved: 0, closed: 0 },
    };
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/support/${encodePathSegment(id)}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/support/${encodePathSegment(id)}`);
    return data;
  },
};

export const bookService = {
  getAll: async (category = 'all') => {
    const q = category && category !== 'all' ? `?category=${encodeURIComponent(category)}` : '';
    const { data } = await api.get(`/books${q}`);
    return data?.books || [];
  },
  getById: async (id) => {
    const { data } = await api.get(`/books/${encodePathSegment(id)}`);
    return data?.book || null;
  },
  uploadPdf: async (file) => {
    const formData = new FormData();
    formData.append('pdf', file);
    const { data } = await api.post('/books/upload-pdf', formData, { timeout: 180000 });
    return data;
  },
  create: async (payload) => {
    const { data } = await api.post('/books', payload);
    return data;
  },
  update: async (id, payload) => {
    const { data } = await api.put(`/books/${encodePathSegment(id)}`, payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/books/${encodePathSegment(id)}`);
    return data;
  },
};

export const notificationService = {
  getAll: async (limit = 30) => {
    const { data } = await api.get(`/notifications?limit=${limit}`);
    return {
      notifications: data?.notifications || [],
      firebaseConfigured: Boolean(data?.firebaseConfigured),
    };
  },
  send: async (payload) => {
    const { data } = await api.post('/notifications/send', payload);
    return data;
  },
  remove: async (id) => {
    const { data } = await api.delete(`/notifications/${encodePathSegment(id)}`);
    return data;
  },
};

export const mandirService = {
  getConfig: async () => {
    const { data } = await api.get('/mandir?all=true');
    return data?.mandir || null;
  },
  updateSettings: async (payload) => {
    const { data } = await api.put('/mandir/settings', payload);
    return data?.mandir || null;
  },
  addDeity: async (payload) => {
    const { data } = await api.post('/mandir/deities', payload);
    return data?.mandir || null;
  },
  updateDeity: async (deityId, payload) => {
    const { data } = await api.put(`/mandir/deities/${encodePathSegment(deityId)}`, payload);
    return data?.mandir || null;
  },
  deleteDeity: async (deityId) => {
    const { data } = await api.delete(`/mandir/deities/${encodePathSegment(deityId)}`);
    return data?.mandir || null;
  },
};

export const prayerService = {
  getAllAdmin: async () => {
    const { data } = await api.get('/prayers/admin/all');
    return data?.data || [];
  },
  updateAdmin: async (id, payload) => {
    const { data } = await api.put(`/prayers/admin/${encodePathSegment(id)}`, payload);
    return data;
  },
  deleteAdmin: async (id) => {
    const { data } = await api.delete(`/prayers/admin/${encodePathSegment(id)}`);
    return data;
  },
};

export const aiSuiteService = {
  getConfig: async () => {
    const { data } = await api.get('/ai-suite/config');
    return data?.config || null;
  },
  updateConfig: async (payload) => {
    const { data } = await api.put('/ai-suite/config', payload);
    return data?.config || null;
  },
  getReports: async (status = 'all') => {
    const q = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    const { data } = await api.get(`/ai-suite/reports${q}`);
    return {
      reports: data?.reports || [],
      counts: data?.counts || { open: 0, reviewed: 0, dismissed: 0 },
    };
  },
  updateReport: async (id, payload) => {
    const { data } = await api.put(`/ai-suite/reports/${encodePathSegment(id)}`, payload);
    return data?.report || null;
  },
  getStats: async () => {
    const { data } = await api.get('/ai-advanced/stats');
    return data?.stats || null;
  },
  clearCache: async () => {
    const { data } = await api.delete('/ai-advanced/cache');
    return data;
  },
};

export const adminUserService = {
  getAll: async ({ page = 1, limit = 20, search = '', status = 'all' } = {}) => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', String(limit));
    if (search.trim()) params.set('search', search.trim());
    if (status && status !== 'all') params.set('status', status);
    const { data } = await api.get(`/admin/users?${params.toString()}`);
    return {
      users: data?.users || [],
      statistics: data?.statistics || {
        totalUsers: 0,
        activeUsers: 0,
        blockedUsers: 0,
        todaySignups: 0,
        weekSignups: 0,
      },
      pagination: data?.pagination || {
        currentPage: 1,
        totalPages: 1,
        totalUsers: 0,
        limit,
      },
    };
  },
  getById: async (id) => {
    const { data } = await api.get(`/admin/users/${encodePathSegment(id)}`);
    return data?.user || null;
  },
  block: async (id) => {
    const { data } = await api.put(`/admin/users/${encodePathSegment(id)}/block`);
    return data;
  },
  unblock: async (id) => {
    const { data } = await api.put(`/admin/users/${encodePathSegment(id)}/unblock`);
    return data;
  },
};

export const analyticsService = {
  getDashboard: async () => {
    const { data } = await api.get('/analytics/dashboard');
    return data;
  },
};

export const subscriptionAdminService = {
  getPlans: async () => {
    const { data } = await api.get('/admin/plans');
    return data?.plans || [];
  },
  createPlan: async (payload) => {
    const { data } = await api.post('/admin/plans', payload);
    return data;
  },
  updatePlan: async (id, payload) => {
    const { data } = await api.put(`/admin/plans/${encodePathSegment(id)}`, payload);
    return data;
  },
  deletePlan: async (id) => {
    const { data } = await api.delete(`/admin/plans/${encodePathSegment(id)}`);
    return data;
  },
  getSubscriptions: async (status = 'all') => {
    const q = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    const { data } = await api.get(`/admin/subscriptions${q}`);
    return {
      stats: data?.stats || {
        activeSubscriptions: 0,
        expiredSubscriptions: 0,
        cancelledSubscriptions: 0,
        totalRevenue: 0,
        payuRevenue: 0,
        razorpayRevenue: 0,
        payuSuccessCount: 0,
      },
      subscriptions: data?.subscriptions || [],
    };
  },
  grantSubscription: async (payload) => {
    const { data } = await api.post('/admin/subscriptions/grant', payload);
    return data;
  },
  cancelSubscription: async (id) => {
    const { data } = await api.put(`/admin/subscriptions/${encodePathSegment(id)}/cancel`);
    return data;
  },
  getPayUTransactions: async () => {
    const { data } = await api.get('/admin/payu-transactions');
    return data?.transactions || [];
  },
  verifyPayUTransaction: async (id) => {
    const { data } = await api.post(`/admin/payu-transactions/${encodePathSegment(id)}/verify`);
    return data;
  },
  syncPendingPayU: async () => {
    const { data } = await api.post('/admin/payu-transactions/sync-pending');
    return data;
  },
  getCoupons: async () => {
    const { data } = await api.get('/admin/coupons');
    return data?.coupons || [];
  },
  createCoupon: async (payload) => {
    const { data } = await api.post('/admin/coupons', payload);
    return data;
  },
  updateCoupon: async (id, payload) => {
    const { data } = await api.put(`/admin/coupons/${encodePathSegment(id)}`, payload);
    return data;
  },
  deleteCoupon: async (id) => {
    const { data } = await api.delete(`/admin/coupons/${encodePathSegment(id)}`);
    return data;
  },
};

export const appConfigService = {
  get: async () => {
    const { data } = await api.get('/admin/app-config');
    return data?.config || null;
  },
  update: async (payload) => {
    const { data } = await api.put('/admin/app-config', payload);
    return data;
  },
};
