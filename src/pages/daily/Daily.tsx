import { useCallback, useEffect, useState } from 'react';
import { getDailyReport, type DailyReportData } from '../../shared/apis/report/reportApi';
import Box from '../../shared/components/box/Box';
import Advice from '../../shared/components/detail/Advice';
import Ai from '../../shared/components/detail/Ai';
import Analysis from '../../shared/components/detail/Analysis';
//import DetailTransaction from '../../shared/components/detail/DetailTransaction';
import TodayResult from '../../shared/components/detail/TodayResult';
import Header from '../../shared/components/header/Header';
import ReportStatus, { type ReportLoadState } from '../../shared/components/report/ReportStatus';
import { isNotFoundError } from '../../shared/utils/isNotFoundError';

const getTodayDateParts = (): { apiDate: string; displayDate: string } => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return {
    apiDate: `${year}-${month}-${day}`,
    displayDate: `${year}년 ${Number(month)}월 ${Number(day)}일`,
  };
};

const Daily = () => {
  const [{ apiDate, displayDate }] = useState(getTodayDateParts);
  const [report, setReport] = useState<DailyReportData | null>(null);
  const [loadState, setLoadState] = useState<ReportLoadState>('loading');

  const fetchDailyReport = useCallback(async () => {
    try {
      const response = await getDailyReport({ date: apiDate });
      setReport(response.data);
      setLoadState('ready');
    } catch (error) {
      setLoadState(isNotFoundError(error) ? 'empty' : 'error');
    }
  }, [apiDate]);

  useEffect(() => {
    void fetchDailyReport();
  }, [fetchDailyReport]);

  const handleRetry = () => {
    setLoadState('loading');
    void fetchDailyReport();
  };

  return (
    <main className="min-h-screen w-full bg-[#F8F9FA] pb-10">
      <Header pageName="Daily" />
      <div className="flex flex-col gap-5 px-5 pt-6">
        <section className="pl-[21px]">
          <p className="text-[12px] font-[400] text-gray-500">{displayDate}</p>
          <h1 className="mt-1 text-[14px] font-[700]">오늘의 거래 리포트</h1>
        </section>
        {loadState !== 'ready' && (
          <ReportStatus
            state={loadState}
            emptyMessage="오늘 매도한 기록이 없어요."
            onRetry={handleRetry}
          />
        )}

        {loadState === 'ready' && report && (
          <>
            <Box>
              <TodayResult {...report.summary} />
            </Box>
            {/*
              <Box>
                <DetailTransaction />
              </Box>
            */}
            <Box>
              <Analysis emotionAnalysis={report.emotionAnalysis} />
            </Box>
            <Box>
              <Ai aiInsight={report.aiInsight} />
            </Box>
            <Box>
              <Advice todayAdvice={report.todayAdvice ?? []} />
            </Box>
          </>
        )}
      </div>
    </main>
  );
};

export default Daily;
