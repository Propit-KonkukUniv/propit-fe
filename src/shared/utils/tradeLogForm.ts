import type { TradeLogRequest } from '@shared/apis/tradelog/tradelogApi';

const DAY_MS = 1000 * 60 * 60 * 24;

export const formatApiDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

export const parseEmotionTags = (value: string): string[] =>
  value
    .split(/[#\s]+/)
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);

export const formatEmotionTags = (tags: string[]): string => tags.map((tag) => `#${tag}`).join(' ');

export const getHoldingDays = (buyDate: string, sellDate: string): number => {
  if (!buyDate || !sellDate) {
    return 0;
  }

  return Math.round((Date.parse(sellDate) - Date.parse(buyDate)) / DAY_MS);
};

/** 서버에는 매수일 대신 보유 기간만 저장되므로 매도일에서 거꾸로 계산한다. */
export const getBuyDate = (sellDate: string, holdingDays: number): string =>
  new Date(Date.parse(sellDate) - holdingDays * DAY_MS).toISOString().slice(0, 10);

export const getDateError = (buyDate: string, sellDate: string): string =>
  getHoldingDays(buyDate, sellDate) < 0 ? '매수일은 매도일보다 늦을 수 없습니다.' : '';

/** 저장할 수 없는 이유를 돌려준다. 문제가 없으면 null이다. */
export const getTradeLogFormError = (request: TradeLogRequest, buyDate: string): string | null => {
  if (!request.sellDate) return '매도일을 입력해 주세요.';
  if (request.sellDate > formatApiDate(new Date())) {
    return '매도일은 오늘 이후로 입력할 수 없습니다.';
  }
  if (!request.stockName.trim()) return '종목명을 입력해 주세요.';
  if (!request.sectorName.trim()) return '업종명을 입력해 주세요.';
  if (request.buyPrice <= 0 || request.sellPrice <= 0) {
    return '매수가와 매도가는 0보다 크게 입력해 주세요.';
  }
  if (request.quantity <= 0) return '수량을 입력해 주세요.';
  if (!buyDate) return '매수일을 입력해 주세요.';

  const dateError = getDateError(buyDate, request.sellDate);
  if (dateError) return dateError;

  if (!request.reason.trim()) return '매매 이유를 입력해 주세요.';
  return null;
};
