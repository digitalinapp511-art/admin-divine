import api, {
  decodeJwtPayload,
  getStoredAdmin,
  getStoredToken,
  isMockApiEnabled,
  isValidAdminToken,
} from './api';
import { mockApi } from './mockStore';

const ALLOWED_ROLES = ['admin', 'superadmin'];

const normalizeAdmin = (rawAdmin, token) => {
  const jwt = decodeJwtPayload(token);
  const base = rawAdmin || {};
  const email = base.email || '';
  const fallbackName = email ? email.split('@')[0] : 'Divine Bhakti Admin';
  const role = String(base.role || jwt?.role || 'admin').toLowerCase();

  return {
    id: base.id || base._id || jwt?.id || '',
    _id: base._id || base.id || jwt?.id || '',
    email,
    name: base.name || fallbackName,
    role: ALLOWED_ROLES.includes(role) ? role : 'admin',
    createdAt: base.createdAt || null,
  };
};

export const authService = {
  login: async ({ email, password, rememberMe }) => {
    if (isMockApiEnabled()) {
      return mockApi.login({ email, password, rememberMe });
    }
    const { data } = await api.post('/admin/login', {
      email,
      password,
    });
    const token = data?.token || data?.data?.token;
    if (!token || !isValidAdminToken(token)) {
      throw new Error('Invalid or unauthorized administrator token received.');
    }
    const rawAdmin = data?.admin || data?.user || data?.data?.admin;
    const admin = normalizeAdmin(rawAdmin, token);
    if (!ALLOWED_ROLES.includes(admin.role)) {
      throw new Error('Access denied: Administrator privileges required.');
    }
    return {
      ...data,
      token,
      admin,
    };
  },

  getProfile: async () => {
    if (isMockApiEnabled()) {
      return mockApi.getProfile();
    }
    const token = getStoredToken();
    if (!token || !isValidAdminToken(token)) {
      throw new Error('Session expired');
    }
    const stored = getStoredAdmin();
    return {
      admin: normalizeAdmin(stored, token),
    };
  },

  updateProfile: async (payload) => {
    if (isMockApiEnabled()) {
      return mockApi.updateProfile(payload);
    }
    throw new Error('Profile update endpoint is not available on this backend.');
  },
};
