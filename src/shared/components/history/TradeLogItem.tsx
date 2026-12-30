import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  deleteTradeLog,
  getTradeLogDetail,
  type TradeLogDetail,
  type TradeLogListItem,
} from '@shared/apis/tradelog/tradelogApi';
import { getApiErrorMessage } from '@shared/utils/getApiErrorMessage';
import ConfirmModal from '@components/modal/ConfirmModal';
import arrowRightIcon from '@assets/home/arrow-right.svg';

interface TradeLogItemProps {
  tradeLog: TradeLogListItem;
  onDeleted: (tradeLogId: number) => void;
}

const formatSigned = (value: number, unit: string, fractionDigits = 0): string => {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toLocaleString('ko-KR', { maximumFractionDigits: fractionDigits })}${unit}`;
};

const getProfitColor = (profit: number): string => {
  if (profit > 0) return 'text-[#E11D48]';
  if (profit < 0) return 'text-[#2563EB]';
  return 'text-gray-800';
};

const TradeLogItem = ({ tradeLog, onDeleted }: TradeLogItemProps) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [detail, setDetail] = useState<TradeLogDetail | null>(null);
  const [isError, setIsError] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchDetail = async () => {
    setIsError(false);
    try {
      const response = await getTradeLogDetail(tradeLog.tradeLogId);
      setDetail(response.data);
    } catch (error) {
      console.error('매매 기록 상세 조회에 실패했습니다.', error);
      setIsError(true);
    }
  };

  const handleToggle = () => {
    if (!isOpen && !detail) {
      void fetchDetail();
    }
    setIsOpen(!isOpen);
  };

  const handleDelete = async () => {
    setIsDeleteModalOpen(false);
    setIsDeleting(true);
    try {
      await deleteTradeLog(tradeLog.tradeLogId);
      onDeleted(tradeLog.tradeLogId);
    } catch (error) {
      alert(getApiErrorMessage(error, '매매 기록을 삭제하지 못했어요.'));
      setIsDeleting(false);
    }
  };

  const rows = detail
    ? [
        { label: '업종', value: detail.sector || '-' },
        { label: '매수가', value: `${detail.buyPrice.toLocaleString()}원` },
        { label: '매도가', value: `${detail.sellPrice.toLocaleString()}원` },
        { label: '수량', value: `${detail.quantity.toLocaleString()}주` },
        { label: '보유 기간', value: `${detail.holdingDays}일` },
      ]
    : [];

  return (
    <div>
      <button
        type="button"
        className="flex w-full items-center justify-between p-5 text-left"
        aria-expanded={isOpen}
        onClick={handleToggle}
      >
        <div className="flex flex-col gap-1">
          <span className="text-[14px] font-bold text-black">{tradeLog.stockName}</span>
          <span className="text-[12px] text-gray-500">
            {tradeLog.sellDate.replaceAll('-', '.')} 매도
          </span>
        </div>
        <img
          src={arrowRightIcon}
          alt=""
          className={`h-5 w-5 transition-transform ${isOpen ? 'rotate-90' : ''}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div className="mx-5 border-t border-gray-100 py-4 text-[13px]">
          {!detail && (
            <p className="text-center text-gray-500">
              {isError ? '상세 기록을 불러오지 못했어요. 다시 눌러 주세요.' : '불러오는 중이에요.'}
            </p>
          )}

          {detail && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">손익</span>
                <span className={`font-bold ${getProfitColor(detail.profitAmount)}`}>
                  {formatSigned(detail.profitAmount, '원')} (
                  {formatSigned(detail.profitRate, '%', 2)})
                </span>
              </div>

              {rows.map((row) => (
                <div key={row.label} className="flex items-center justify-between">
                  <span className="text-gray-500">{row.label}</span>
                  <span className="font-medium text-gray-800">{row.value}</span>
                </div>
              ))}

              {detail.reason && (
                <div className="flex flex-col gap-1">
                  <span className="text-gray-500">매매 이유</span>
                  <p className="whitespace-pre-wrap break-words text-gray-800">{detail.reason}</p>
                </div>
              )}

              {detail.emotionTags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {detail.emotionTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[#EEF2FF] px-3 py-1 text-[12px] font-medium text-[#646BFA]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  className="rounded-lg bg-gray-100 px-4 py-2 text-[12px] font-semibold text-gray-700"
                  disabled={isDeleting}
                  onClick={() => navigate(`/history/${tradeLog.tradeLogId}/edit`)}
                >
                  수정
                </button>
                <button
                  type="button"
                  className="rounded-lg bg-red-50 px-4 py-2 text-[12px] font-semibold text-red-600 disabled:opacity-60"
                  disabled={isDeleting}
                  onClick={() => setIsDeleteModalOpen(true)}
                >
                  {isDeleting ? '삭제 중...' : '삭제'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={isDeleteModalOpen}
        title="매매 기록 삭제"
        message={`${tradeLog.stockName} 기록을 삭제할까요?\n삭제하면 되돌릴 수 없어요.`}
        onConfirm={() => void handleDelete()}
        onCancel={() => setIsDeleteModalOpen(false)}
      />
    </div>
  );
};

export default TradeLogItem;
