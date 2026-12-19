import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AUTH_STORAGE_KEYS,
  clearStoredToken,
  decodeJwtPayload,
  getStoredToken,
  isMockApiEnabled,
  isValidAdminToken,
  registerUnauthorizedHandler,
  setStoredAuth,
} from '../services/api';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    clearStoredToken();
    setAdmin(null);
  }, []);

  const verifySession = useCallback(async () => {
    const token = getStoredToken();
    if (!token || (!isMockApiEnabled() && !isValidAdminToken(token))) {
      clearStoredToken();
      setAdmin(null);
      setLoading(false);
      return;
    }

    try {
      const data = await authService.getProfile();
      setAdmin(data.admin || data.data || data);
    } catch {
      clearStoredToken();
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setAdmin(null);
    });
    verifySession();
  }, [verifySession]);

  // Cross-tab logout/login synchronization
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (
        event.key === AUTH_STORAGE_KEYS.TOKEN_KEY ||
        event.key === AUTH_STORAGE_KEYS.ADMIN_KEY ||
        event.key === null
      ) {
        if (!getStoredToken()) {
          setAdmin(null);
        } else {
          verifySession();
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [verifySession]);

  // Automatic logout when JWT expires
  useEffect(() => {
    if (isMockApiEnabled() || !admin) return undefined;
    const token = getStoredToken();
    const payload = decodeJwtPayload(token);
    if (!payload?.exp) return undefined;

    const msUntilExpiry = payload.exp * 1000 - Date.now();
    if (msUntilExpiry <= 0) {
      logout();
      return undefined;
    }

    // Clamp setTimeout to 32-bit signed int max (~24.8 days)
    const clampedDelay = Math.min(msUntilExpiry, 2147483647);
    const timer = setTimeout(() => {
      if (msUntilExpiry <= 2147483647) {
        logout();
      } else {
        verifySession();
      }
    }, clampedDelay);

    return () => clearTimeout(timer);
  }, [admin, logout, verifySession]);

  const login = async ({ email, password, rememberMe = false }) => {
    const data = await authService.login({ email, password, rememberMe });
    if (data?.token) {
      setStoredAuth({ token: data.token, admin: data.admin }, rememberMe);
    }
    setAdmin(data.admin);
    return data;
  };

  const refreshProfile = async () => {
    const data = await authService.getProfile();
    const profile = data.admin || data.data || data;
    setAdmin(profile);
    return profile;
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: Boolean(admin),
        loading,
        login,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
