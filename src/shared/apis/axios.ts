import axios, { type InternalAxiosRequestConfig } from 'axios';
import { LoginExpiredError, refreshAccessToken } from './refreshAccessToken';
import { clearTokens, getAccessToken } from './tokenStorage';

type RetriableRequestConfig = InternalAxiosRequestConfig & {
  sentAccessToken?: string | null;
  isRetried?: boolean;
};

const PUBLIC_URLS = ['/users/login', '/users/signup'];

const isPublicRequest = (url = ''): boolean =>
  PUBLIC_URLS.some((publicUrl) => url.includes(publicUrl));

const moveToLogin = (): void => {
  clearTokens();
  if (window.location.pathname !== '/login') {
    window.location.replace('/login?expired=1');
  }
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false,
});

api.interceptors.request.use((config: RetriableRequestConfig) => {
  if (isPublicRequest(config.url)) {
    config.headers.delete('Authorization');
    return config;
  }

  const accessToken = getAccessToken();
  config.sentAccessToken = accessToken;

  if (accessToken) {
    config.headers.set('Authorization', `Bearer ${accessToken}`);
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    const config = error.config as RetriableRequestConfig | undefined;
    if (!config || isPublicRequest(config.url)) {
      return Promise.reject(error);
    }

    // 새 토큰으로 다시 보냈는데도 401이면 더 시도하지 않는다
    if (config.isRetried) {
      moveToLogin();
      return Promise.reject(error);
    }

    try {
      await refreshAccessToken(config.sentAccessToken ?? null);
    } catch (refreshError) {
      // 네트워크 오류처럼 일시적인 실패로는 로그아웃시키지 않는다
      if (refreshError instanceof LoginExpiredError) {
        moveToLogin();
      }
      return Promise.reject(error);
    }

    config.isRetried = true;
    return api(config);
  }
);

export default api;
