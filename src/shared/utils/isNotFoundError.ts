import axios from 'axios';

/** 서버는 리포트를 만들 매매 기록이 없을 때 404를 준다. */
export const isNotFoundError = (error: unknown): boolean =>
  axios.isAxiosError(error) && error.response?.status === 404;
