import { useEffect, useState } from 'react';
import { getTradeLogs, type TradeLogListItem } from '@shared/apis/tradelog/tradelogApi';
import Box from '@components/box/Box';
import Header from '@components/header/Header';
import TradeLogItem from '@components/history/TradeLogItem';

const History = () => {
  const [tradeLogs, setTradeLogs] = useState<TradeLogListItem[] | null>(null);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const fetchTradeLogs = async () => {
      try {
        const response = await getTradeLogs();
        setTradeLogs(response.data);
      } catch (error) {
        console.error('매매 기록 목록 조회에 실패했습니다.', error);
        setIsError(true);
      }
    };

    void fetchTradeLogs();
  }, []);

  const handleDeleted = (tradeLogId: number) => {
    setTradeLogs((prev) => prev?.filter((item) => item.tradeLogId !== tradeLogId) ?? null);
  };

  const getStatusMessage = (): string | null => {
    if (isError) return '매매 기록을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';
    if (!tradeLogs) return '매매 기록을 불러오는 중이에요.';
    if (tradeLogs.length === 0) return '아직 매매 기록이 없어요.';
    return null;
  };

  const statusMessage = getStatusMessage();

  return (
    <main className="min-h-screen w-full bg-[#F8F9FA] pb-10">
      <Header pageName="History" />
      <div className="flex flex-col gap-5 px-5 pt-6">
        <section className="pl-[2px]">
          <p className="text-[12px] font-medium text-gray-500">매도일 최신순</p>
          <h1 className="mt-1 text-[18px] font-bold">이전 매매 기록</h1>
        </section>

        {statusMessage && (
          <p className="py-10 text-center text-[13px] text-gray-500">{statusMessage}</p>
        )}

        {tradeLogs?.map((tradeLog) => (
          <Box key={tradeLog.tradeLogId}>
            <TradeLogItem tradeLog={tradeLog} onDeleted={handleDeleted} />
          </Box>
        ))}
      </div>
    </main>
  );
};

export default History;
