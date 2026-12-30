import axios from 'axios';

/** 서버가 알려준 실패 이유를 꺼낸다. 없으면 fallback을 쓴다. */
export const getApiErrorMessage = (error: unknown, fallback: string): string => {
  if (!axios.isAxiosError(error)) return fallback;
  if (!error.response) return '서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.';

  return (error.response.data as { message?: string } | undefined)?.message || fallback;
};
