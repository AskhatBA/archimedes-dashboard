import axios from 'axios';
import { env } from '@/shared/config';
import { useAuthStore } from '@/shared/lib';

const ADMIN_LOGIN_PATH = '/auth/admin/login';

export const axiosInstance = axios.create({
  baseURL: `${env.apiBaseUrl}/v1/api`,
  headers: { 'Content-Type': 'application/json' },
});

// The token lives in the persisted auth store — reading it here (rather than from a
// separate localStorage key) keeps the header in sync with whatever `Protected` gates on.
axiosInstance.interceptors.request.use((config) => {
  const { token } = useAuthStore.getState();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// A single module can be forbidden to a valid staff account. Only the session
// probe can reject dashboard access altogether. Ignore replies for a previous login.
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const path = error?.config?.url;
    const { token, logout } = useAuthStore.getState();
    const rejected = status === 401 || (status === 403 && path === '/auth/admin/me');

    if (
      path !== ADMIN_LOGIN_PATH &&
      rejected &&
      token &&
      error?.config?.headers?.Authorization === `Bearer ${token}`
    ) {
      logout();
    }

    return Promise.reject(error);
  },
);
