export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/+$/, '');
export const BACKEND_BASE_URL = (import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000').replace(/\/+$/, '');

export const AUTH_TOKEN_KEY = 'posko_auth_token';
export const AUTH_USER_KEY = 'posko_auth_user';
export const AUTH_EXPIRED_EVENT = 'posko:auth-expired';

export function getStoredToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function clearStoredAuth() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
  localStorage.removeItem('posko_auth_session');
}

/**
 * Menggabungkan VITE_BACKEND_URL dengan path_foto dari backend.
 * Contoh: '/uploads/bukti-123.jpg' -> 'http://localhost:3000/uploads/bukti-123.jpg'
 */
export function getAssetUrl(pathFoto) {
  if (!pathFoto || typeof pathFoto !== 'string') return '';
  const trimmed = pathFoto.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${BACKEND_BASE_URL}${normalizedPath}`;
}

/**
 * Wrapper fetch standar untuk berkomunikasi dengan Backend REST API.
 * - Otomatis menyertakan header Authorization: Bearer <token> dari localStorage
 * - Otomatis memasang Content-Type: application/json kecuali body berupa FormData
 * - Menangani 401 (selain /auth/login) dengan membersihkan sesi & redirect ke /login
 * - Melempar Error dengan pesan asli backend jika response gagal
 */
export async function apiRequest(endpoint, options = {}) {
  const {
    method = 'GET',
    body,
    headers: customHeaders = {},
    skipAuthRedirect = false,
    ...restOptions
  } = options;

  const isFullUrl = /^https?:\/\//i.test(endpoint);
  const normalizedEndpoint = isFullUrl
    ? endpoint
    : endpoint.startsWith('/')
      ? endpoint
      : `/${endpoint}`;
  const url = isFullUrl ? endpoint : `${API_BASE_URL}${normalizedEndpoint}`;

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const headers = { ...customHeaders };

  if (!isFormData && !Object.keys(headers).some((k) => k.toLowerCase() === 'content-type')) {
    headers['Content-Type'] = 'application/json';
  }

  const token = getStoredToken();
  if (token && !Object.keys(headers).some((k) => k.toLowerCase() === 'authorization')) {
    headers.Authorization = `Bearer ${token}`;
  }

  let preparedBody = body;
  if (body !== undefined && body !== null && !isFormData && typeof body !== 'string') {
    preparedBody = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: preparedBody,
      ...restOptions,
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server backend. Pastikan server berjalan di ' + BACKEND_BASE_URL);
  }

  const rawText = await response.text();
  let json = null;
  if (rawText) {
    try {
      json = JSON.parse(rawText);
    } catch {
      json = null;
    }
  }

  const isLoginEndpoint = normalizedEndpoint === '/auth/login' || normalizedEndpoint.endsWith('/auth/login');

  if (response.status === 401 && !isLoginEndpoint && !skipAuthRedirect) {
    clearStoredAuth();
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    if (window.location.pathname !== '/login') {
      window.location.assign('/login');
    }
  }

  if (!response.ok || (json && json.success === false)) {
    const message = json?.message || `Permintaan gagal dengan status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.errors = json?.errors || null;
    throw err;
  }

  return json;
}
