import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  getTradeLogDetail,
  updateTradeLog,
  type TradeLogDetail,
  type TradeLogRequest,
} from '@shared/apis/tradelog/tradelogApi';
import { getApiErrorMessage } from '@shared/utils/getApiErrorMessage';
import {
  formatEmotionTags,
  getBuyDate,
  getDateError,
  getHoldingDays,
  getTradeLogFormError,
  parseEmotionTags,
} from '@shared/utils/tradeLogForm';
import Box from '@components/box/Box';
import Header from '@components/header/Header';
import WriteForm from '@components/write/WriteForm';

interface EditFormProps {
  tradeLog: TradeLogDetail;
}

const EditForm = ({ tradeLog }: EditFormProps) => {
  const navigate = useNavigate();

  const [tradeLogRequest, setTradeLogRequest] = useState<TradeLogRequest>({
    sellDate: tradeLog.sellDate,
    stockName: tradeLog.stockName,
    sectorName: tradeLog.sector ?? '',
    buyPrice: tradeLog.buyPrice,
    sellPrice: tradeLog.sellPrice,
    quantity: tradeLog.quantity,
    holdingDays: tradeLog.holdingDays,
    reason: tradeLog.reason ?? '',
    emotionTags: tradeLog.emotionTags,
  });
  const [buyDate, setBuyDate] = useState(() => getBuyDate(tradeLog.sellDate, tradeLog.holdingDays));
  const [emotionTagInput, setEmotionTagInput] = useState(() =>
    formatEmotionTags(tradeLog.emotionTags)
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const holdingDays = Math.max(0, getHoldingDays(buyDate, tradeLogRequest.sellDate));

  const handleTradeLogRequestChange = <K extends keyof TradeLogRequest>(
    field: K,
    value: TradeLogRequest[K]
  ) => {
    setTradeLogRequest((prev) => ({ ...prev, [field]: value }));
  };

  const handleEmotionTagInputChange = (value: string) => {
    setEmotionTagInput(value);
    handleTradeLogRequestChange('emotionTags', parseEmotionTags(value));
  };

  const handleSave = async () => {
    const formError = getTradeLogFormError(tradeLogRequest, buyDate);
    if (formError) {
      alert(formError);
      return;
    }

    setIsSubmitting(true);
    try {
      await updateTradeLog(tradeLog.tradeLogId, { ...tradeLogRequest, holdingDays });
      navigate('/history', { replace: true });
    } catch (error) {
      alert(getApiErrorMessage(error, '매매 기록을 수정하지 못했어요.'));
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Box>
        <WriteForm
          tradeLogRequest={tradeLogRequest}
          buyDate={buyDate}
          holdingDays={holdingDays}
          dateError={getDateError(buyDate, tradeLogRequest.sellDate)}
          emotionTagInput={emotionTagInput}
          onTradeLogRequestChange={handleTradeLogRequestChange}
          onBuyDateChange={setBuyDate}
          onEmotionTagInputChange={handleEmotionTagInputChange}
        />
      </Box>

      <div className="mt-2 flex gap-3">
        <button
          type="button"
          onClick={() => navigate('/history', { replace: true })}
          disabled={isSubmitting}
          className="h-[60px] flex-1 rounded-[12px] bg-gray-100 text-[16px] font-bold text-gray-600"
        >
          취소
        </button>
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={isSubmitting}
          className="h-[60px] flex-[2] rounded-[12px] bg-[#646BFA] text-[16px] font-bold text-white shadow-lg disabled:opacity-60"
        >
          {isSubmitting ? '저장 중...' : '수정 저장'}
        </button>
      </div>
    </>
  );
};

const Edit = () => {
  const tradeLogId = Number(useParams().tradeLogId);
  const [tradeLog, setTradeLog] = useState<TradeLogDetail | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isCancelled = false;

    const fetchTradeLog = async () => {
      try {
        const response = await getTradeLogDetail(tradeLogId);
        if (!isCancelled) setTradeLog(response.data);
      } catch (error) {
        if (!isCancelled) {
          setErrorMessage(getApiErrorMessage(error, '매매 기록을 불러오지 못했어요.'));
        }
      }
    };

    void fetchTradeLog();

    return () => {
      isCancelled = true;
    };
  }, [tradeLogId]);

  return (
    <main className="min-h-screen w-full bg-[#F8F9FA] pb-10">
      <Header pageName="Edit" />
      <div className="flex flex-col gap-5 px-5 pt-6">
        <h1 className="pl-[2px] text-[18px] font-bold">매매 기록 수정</h1>

        {tradeLog ? (
          <EditForm key={tradeLog.tradeLogId} tradeLog={tradeLog} />
        ) : (
          <p className="py-10 text-center text-[13px] text-gray-500">
            {errorMessage || '매매 기록을 불러오는 중이에요.'}
          </p>
        )}
      </div>
    </main>
  );
};

export default Edit;
