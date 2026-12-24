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

  const explicitRoles = [base.role, jwt?.role]
    .filter((value) => value !== undefined && value !== null && String(value).trim() !== '')
    .map((value) => String(value).trim().toLowerCase());

  const unauthorizedRole = explicitRoles.find((value) => !ALLOWED_ROLES.includes(value));
  const resolvedRole = unauthorizedRole || explicitRoles[0] || 'admin';

  return {
    id: base.id || base._id || jwt?.id || '',
    _id: base._id || base.id || jwt?.id || '',
    email,
    name: base.name || fallbackName,
    role: resolvedRole,
    createdAt: base.createdAt || null,
  };
};

export const authService = {
  login: async ({ email, password, rememberMe }) => {
    if (isMockApiEnabled()) {
      return mockApi.login({ email, password, rememberMe });
    }
    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      throw new Error('Please enter both your email address and password.');
    }
    const { data } = await api.post('/admin/login', {
      email,
      password,
    });
    const token = data?.token || data?.data?.token;
    if (!token) {
      throw new Error('Server did not return a login token. Please check backend response.');
    }
    const jwtPayload = decodeJwtPayload(token);
    if (!jwtPayload) {
      throw new Error('Received a malformed authentication token from server.');
    }
    if (typeof jwtPayload.exp !== 'number' || jwtPayload.exp * 1000 <= Date.now()) {
      throw new Error('Received an expired token. Please verify server and device clocks.');
    }
    if (jwtPayload.role && !ALLOWED_ROLES.includes(String(jwtPayload.role).toLowerCase())) {
      throw new Error(`Access denied: role "${jwtPayload.role}" is not allowed in Admin Panel.`);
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
    const admin = normalizeAdmin(stored, token);
    if (!ALLOWED_ROLES.includes(admin.role)) {
      throw new Error('Access denied: Administrator privileges required.');
    }
    return { admin };
  },

  updateProfile: async (payload) => {
    if (isMockApiEnabled()) {
      return mockApi.updateProfile(payload);
    }
    throw new Error('Profile update endpoint is not available on this backend.');
  },
};
