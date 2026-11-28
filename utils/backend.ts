import axios from 'axios';
import { backend } from '../constants/Backend';
import { getSecureValueFor, secureSave } from './storage';

// Solo debe haber un interceptor de cada tipo: al registrar uno nuevo se quita el anterior.
let accessInterceptorId: number | null = null;
let refreshInterceptorId: number | null = null;

export const setAccessTokenInterceptor = (token: string) => {
  if (accessInterceptorId !== null) {
    backend.interceptors.request.eject(accessInterceptorId);
  }
  accessInterceptorId = backend.interceptors.request.use((config) => {
    if (!config.headers) {
      return config;
    }

    if (!config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });
};

export const setRefreshTokenInterceptor = (
  handleUnauthorized: () => void | Promise<void>
) => {
  if (refreshInterceptorId !== null) {
    backend.interceptors.response.eject(refreshInterceptorId);
  }
  refreshInterceptorId = backend.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;
      const isAuthRequest = originalRequest?.url?.includes('token/');

      if (
        error.response?.status === 401 &&
        originalRequest &&
        !isAuthRequest &&
        !originalRequest._retry
      ) {
        originalRequest._retry = true;
        try {
          const refresh = await getSecureValueFor('refreshToken');

          const res = await backend.post('api/token/refresh/', {
            refresh,
          });
          const { access, refresh: newRefresh } = res.data;
          if (newRefresh) {
            await secureSave(
              'refreshToken',
              newRefresh,
              'Hubo un problema al guardar el token de refrescamiento'
            );
          }
          setAccessTokenInterceptor(access);
          originalRequest.headers.Authorization = 'Bearer ' + access;
          return backend(originalRequest);
        } catch (err) {
          const status = axios.isAxiosError(err) ? err.response?.status : null;
          if (status === 401 || status === 403) {
            await handleUnauthorized();
          }
        }
      }
      return Promise.reject(error);
    }
  );
};

/** Quita los interceptores de sesión (al cerrar sesión). */
export const clearAuthInterceptors = () => {
  if (accessInterceptorId !== null) {
    backend.interceptors.request.eject(accessInterceptorId);
    accessInterceptorId = null;
  }
  if (refreshInterceptorId !== null) {
    backend.interceptors.response.eject(refreshInterceptorId);
    refreshInterceptorId = null;
  }
};
