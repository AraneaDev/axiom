/** Outside the app shell, so nothing on it calls a route that 2FA enforcement refuses. */
const TWO_FACTOR_SETUP_PATH = '/setup-2fa';
const API_BASE = '/api';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
    /** What the error carries besides its message, such as a link to follow */
    public details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

let accessToken: string | null = localStorage.getItem('accessToken');
let refreshToken: string | null = localStorage.getItem('refreshToken');
let refreshPromise: Promise<void> | null = null;

/**
 *
 * @param access
 * @param refresh
 */
export function setTokens(access: string, refresh: string) {
  accessToken = access;
  refreshToken = refresh;
  localStorage.setItem('accessToken', access);
  localStorage.setItem('refreshToken', refresh);
}

/**
 *
 */
export function clearTokens() {
  accessToken = null;
  refreshToken = null;
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
}

/**
 *
 */
export function getAccessToken() {
  return accessToken;
}

/**
 *
 */
export function getRefreshToken() {
  return refreshToken;
}

async function refreshAccessToken(): Promise<void> {
  if (!refreshToken) throw new ApiError(401, 'No refresh token');

  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) {
    clearTokens();
    throw new ApiError(401, 'Refresh failed');
  }

  const data = await res.json();
  setTokens(data.accessToken, data.refreshToken);
}

/**
 * Refuse a path that climbs. A part of a path can come from the address bar, and a browser turns
 * `..` into another endpoint than the one meant.
 * @param path - The path, with its query
 */
function straight(path: string): string {
  // A browser also reads a backslash as a slash, %2e as a dot, and skips tabs and newlines
  const parts = path
    .split(/[?#]/, 1)[0]
    .replace(/[\t\n\r]/g, '')
    .replace(/%2e/gi, '.')
    .split(/[/\\]/);
  if (parts.includes('..')) throw new Error('Invalid path');
  return path;
}

/**
 * The address of an endpoint.
 * @param path - The path below /api, with its query
 */
function endpoint(path: string): string {
  return `${API_BASE}${straight(path)}`;
}

/**
 *
 * @param path
 * @param options
 */
export async function api<T = unknown>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.headers as Record<string, string>),
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  let res = await fetch(endpoint(path), { ...options, headers });

  // Auto-refresh on 401
  if (res.status === 401 && refreshToken) {
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }
    try {
      await refreshPromise;
    } catch {
      // Refresh failed -- redirect to login
      window.location.href = '/login';
      throw new ApiError(401, 'Session expired');
    }

    headers['Authorization'] = `Bearer ${accessToken}`;
    res = await fetch(endpoint(path), { ...options, headers });
  }

  // No refresh token and still 401 -- redirect to login
  // Skip redirect for auth endpoints (login returns 401 for 2FA, invalid creds, etc.)
  if (res.status === 401 && !refreshToken && !path.startsWith('/auth/')) {
    clearTokens();
    window.location.href = '/login';
    throw new ApiError(401, 'Session expired');
  }

  if (!res.ok) {
    const body = await res.json().catch((err) => {
      console.error('Failed to parse error response JSON', err);
      return {};
    });

    // 2FA enforcement: the setup page is the one page this user can use
    if (
      res.status === 403 &&
      body?.error?.code === 'TWO_FACTOR_SETUP_REQUIRED' &&
      typeof window !== 'undefined'
    ) {
      if (window.location.pathname !== TWO_FACTOR_SETUP_PATH) {
        window.location.href = TWO_FACTOR_SETUP_PATH;
      }
      return Promise.reject(new Error(body.error.message));
    }

    throw new ApiError(
      res.status,
      body.error?.message ?? 'Request failed',
      body.error?.code,
      body.error?.details,
    );
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

async function fetchWithAuth(url: string, init?: RequestInit): Promise<Response> {
  return fetch(straight(url), {
    ...init,
    headers: {
      ...init?.headers,
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
  });
}

/**
 * Fetch a file as a Blob with auth. Refreshes an expired access token once (sharing the
 * single in-flight refresh with the other helpers) and retries.
 * @param url - Absolute path of the file, e.g. /api/attachments/<id>.
 * @param init - Headers and such for the request.
 * @returns The file.
 * @throws {ApiError} With the response status when the file can't be fetched.
 */
export async function getBlob(url: string, init?: RequestInit): Promise<Blob> {
  let res = await fetchWithAuth(url, init);
  if (res.status === 401 && refreshToken) {
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }
    try {
      await refreshPromise;
    } catch {
      window.location.href = '/login';
      throw new ApiError(401, 'Session expired');
    }
    res = await fetchWithAuth(url, init);
  }
  if (!res.ok) throw new ApiError(res.status, 'File could not be loaded');
  return res.blob();
}

/**
 * Send a FormData request with auth, auto-refresh, and error handling.
 * Use for file uploads where Content-Type must be set by the browser.
 * @param path
 * @param formData
 * @param method
 */
export async function apiFormData<T = unknown>(
  path: string,
  formData: FormData,
  method = 'POST',
): Promise<T> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'XMLHttpRequest',
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  let res = await fetch(endpoint(path), { method, headers, body: formData });

  if (res.status === 401 && refreshToken) {
    if (!refreshPromise) {
      refreshPromise = refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
    }
    try {
      await refreshPromise;
    } catch {
      window.location.href = '/login';
      throw new ApiError(401, 'Session expired');
    }

    headers['Authorization'] = `Bearer ${accessToken}`;
    res = await fetch(endpoint(path), { method, headers, body: formData });
  }

  if (res.status === 401 && !refreshToken) {
    clearTokens();
    window.location.href = '/login';
    throw new ApiError(401, 'Session expired');
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));

    // 2FA enforcement: the setup page is the one page this user can use
    if (
      res.status === 403 &&
      body?.error?.code === 'TWO_FACTOR_SETUP_REQUIRED' &&
      typeof window !== 'undefined'
    ) {
      if (window.location.pathname !== TWO_FACTOR_SETUP_PATH) {
        window.location.href = TWO_FACTOR_SETUP_PATH;
      }
      return Promise.reject(new Error(body.error.message));
    }

    throw new ApiError(
      res.status,
      body.error?.message ?? 'Request failed',
      body.error?.code,
      body.error?.details,
    );
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// Convenience methods
export const get = <T = unknown>(path: string) => api<T>(path);
export const post = <T = unknown>(path: string, body: unknown) =>
  api<T>(path, { method: 'POST', body: JSON.stringify(body) });
export const patch = <T = unknown>(path: string, body: unknown) =>
  api<T>(path, { method: 'PATCH', body: JSON.stringify(body) });
export const put = <T = unknown>(path: string, body: unknown) =>
  api<T>(path, { method: 'PUT', body: JSON.stringify(body) });
export const del = <T = unknown>(path: string) => api<T>(path, { method: 'DELETE' });
