import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

import { USERS } from '@/constants/api.constant';
import { tokenStorage } from '@/lib/token-storage';
import type { RefreshTokenResponse } from '@/types/user.types';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

const baseURL = process.env.EXPO_PUBLIC_BASE_URL;

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    if (config.data instanceof FormData) {
      config.headers.delete('Content-Type');
    }
    const token = await tokenStorage.getAccessToken();
    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;

    const hasAuthHeader = Boolean(originalRequest?.headers?.get?.('Authorization'));

    if (
      (status === 401 || status === 403) &&
      originalRequest &&
      !originalRequest._retry &&
      hasAuthHeader
    ) {
      originalRequest._retry = true;
      const refreshToken = await tokenStorage.getRefreshToken();

      if (refreshToken) {
        try {
          const res = await axios.post<RefreshTokenResponse>(
            `${baseURL ?? ''}${USERS.refreshToken}`,
            { token: refreshToken }
          );

          if (res.data.success && res.data.accessToken) {
            await tokenStorage.setAccessToken(res.data.accessToken);
            originalRequest.headers.set('Authorization', `Bearer ${res.data.accessToken}`);
            return api(originalRequest);
          }

          throw new Error('Refresh token invalid');
        } catch (refreshError) {
          await tokenStorage.clearAll();
          unauthorizedHandler?.();
          return Promise.reject(refreshError);
        }
      } else {
        await tokenStorage.clearAll();
        unauthorizedHandler?.();
      }
    }

    return Promise.reject(error);
  }
);

export default api;
