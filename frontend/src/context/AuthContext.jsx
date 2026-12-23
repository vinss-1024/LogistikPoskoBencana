import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AUTH_EXPIRED_EVENT,
  AUTH_TOKEN_KEY,
  AUTH_USER_KEY,
  apiRequest,
  clearStoredAuth,
} from '../services/api';

const AuthContext = createContext(null);

export const ROLE_HOME_ROUTES = {
  admin: '/admin',
  pengirim: '/pengirim/tugas',
  koordinator: '/koordinator',
};

export function getDefaultRouteByRole(namaRole) {
  return ROLE_HOME_ROUTES[namaRole] || '/login';
}

export function getUserInitials(nama) {
  if (!nama || typeof nama !== 'string') return 'US';
  const parts = nama.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'US';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function readStoredUser() {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(AUTH_TOKEN_KEY));
  const [user, setUser] = useState(() => readStoredUser());
  const [isLoading, setIsLoading] = useState(() => Boolean(localStorage.getItem(AUTH_TOKEN_KEY)));

  const logout = useCallback(() => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
  }, []);

  const refreshMe = useCallback(async () => {
    const storedToken = localStorage.getItem(AUTH_TOKEN_KEY);
    if (!storedToken) {
      clearStoredAuth();
      setToken(null);
      setUser(null);
      return null;
    }

    const res = await apiRequest('/auth/me', { skipAuthRedirect: true });
    const freshUser = res.data;
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(freshUser));
    setToken(storedToken);
    setUser(freshUser);
    return freshUser;
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    });

    const { token: newToken, user: loggedInUser } = res.data;
    localStorage.setItem(AUTH_TOKEN_KEY, newToken);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(loggedInUser));
    localStorage.removeItem('posko_auth_session');

    setToken(newToken);
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  // Verifikasi sesi ke GET /api/auth/me setiap kali aplikasi dimuat ulang jika ada token
  useEffect(() => {
    let active = true;

    async function verifySession() {
      const storedToken = localStorage.getItem(AUTH_TOKEN_KEY);
      if (!storedToken) {
        if (active) setIsLoading(false);
        return;
      }

      try {
        const res = await apiRequest('/auth/me', { skipAuthRedirect: true });
        if (!active) return;
        const freshUser = res.data;
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(freshUser));
        setToken(storedToken);
        setUser(freshUser);
      } catch (err) {
        if (!active) return;
        // Jika token tidak valid/kedaluwarsa atau belum ada cache user, bersihkan sesi
        if (err.status === 401 || err.status === 403 || !readStoredUser()) {
          clearStoredAuth();
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    verifySession();

    return () => {
      active = false;
    };
  }, []);

  // Sinkronkan state ketika apiRequest mendeteksi 401 di tengah sesi
  useEffect(() => {
    const handleExpired = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isLoading,
      login,
      logout,
      refreshMe,
    }),
    [token, user, isLoading, login, logout, refreshMe],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider');
  }
  return ctx;
}
