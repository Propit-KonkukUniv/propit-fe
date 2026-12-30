import axios from 'axios';
import { getAccessToken, getRefreshToken, saveTokens, type AuthTokens } from './tokenStorage';

const REFRESH_TIMEOUT_MS = 10_000;
const REFRESH_LOCK_NAME = 'propit-token-refresh';

/** 다시 로그인해야만 하는 상태 */
export class LoginExpiredError extends Error {}

const requestNewTokens = async (refreshToken: string): Promise<AuthTokens> => {
  try {
    // 공용 api 인스턴스를 쓰면 이 요청의 401도 다시 재발급을 시도하게 되므로 따로 보낸다
    const response = await axios.post<{ data: AuthTokens }>(
      `${import.meta.env.VITE_API_BASE_URL}/users/refresh`,
      { refreshToken },
      { timeout: REFRESH_TIMEOUT_MS }
    );
    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      throw new LoginExpiredError();
    }
    throw error;
  }
};

const refresh = async (failedAccessToken: string | null): Promise<string> => {
  // 기다리는 동안 다른 요청이나 다른 탭이 이미 새 토큰을 받아 뒀다면 그걸 쓴다
  const currentAccessToken = getAccessToken();
  if (currentAccessToken && currentAccessToken !== failedAccessToken) {
    return currentAccessToken;
  }

  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new LoginExpiredError();
  }

  const tokens = await requestNewTokens(refreshToken);

  // 재발급을 기다리는 사이에 로그아웃했다면 토큰을 되살리지 않는다
  if (getRefreshToken() !== refreshToken) {
    throw new LoginExpiredError();
  }

  saveTokens(tokens);
  return tokens.accessToken;
};

/**
 * 새 access token을 받는다. refresh token은 한 번 쓰면 바뀌므로 한 번에 하나씩만 실행한다.
 */
export const refreshAccessToken = (failedAccessToken: string | null): Promise<string> => {
  // Web Locks는 다른 탭까지 순서를 맞춰 준다. https나 localhost가 아니면 없을 수 있다.
  if (navigator.locks) {
    return navigator.locks.request(REFRESH_LOCK_NAME, () => refresh(failedAccessToken));
  }
  return refreshInThisTab(failedAccessToken);
};

let pendingRefresh: Promise<string> | null = null;

const refreshInThisTab = (failedAccessToken: string | null): Promise<string> => {
  pendingRefresh ??= refresh(failedAccessToken).finally(() => {
    pendingRefresh = null;
  });
  return pendingRefresh;
};
