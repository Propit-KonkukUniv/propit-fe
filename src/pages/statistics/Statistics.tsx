import { useCallback, useEffect, useState } from 'react';
import Box from '../../shared/components/box/Box';
import Header from '../../shared/components/header/Header';
import ReportStatus, { type ReportLoadState } from '../../shared/components/report/ReportStatus';
import DeepAnalysis from '../../shared/components/statistics/DeepAnalysis';
import InvestmentStrategy from '../../shared/components/statistics/InvestmentStrategy';
import SectorPerformance from '../../shared/components/statistics/SectorPerformance';
import TotalResult from '../../shared/components/statistics/TotalResult';
import YieldTrend from '../../shared/components/statistics/YieldTrend';
import { getOverviewReport, type OverviewReportData } from '../../shared/apis/report/reportApi';
import { isNotFoundError } from '../../shared/utils/isNotFoundError';

const getDisplayDate = (): string => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth() + 1;
  const day = today.getDate();

  return `${year}년 ${month}월 ${day}일`;
};

const Statistics = () => {
  const [report, setReport] = useState<OverviewReportData | null>(null);
  const [loadState, setLoadState] = useState<ReportLoadState>('loading');
  const [displayDate] = useState(getDisplayDate);

  const fetchOverviewReport = useCallback(async () => {
    try {
      const response = await getOverviewReport();
      setReport(response.data);
      setLoadState('ready');
    } catch (error) {
      setLoadState(isNotFoundError(error) ? 'empty' : 'error');
    }
  }, []);

  useEffect(() => {
    void fetchOverviewReport();
  }, [fetchOverviewReport]);

  const handleRetry = () => {
    setLoadState('loading');
    void fetchOverviewReport();
  };

  return (
    <main className="min-h-screen w-full bg-[#F8F9FA] pb-10">
      <Header pageName="Statistics" />

      <div className="flex flex-col gap-5 px-5 pt-6">
        <section className="pl-[2px]">
          <p className="text-[12px] font-medium text-gray-500">{displayDate}</p>
          <h1 className="mt-1 text-[18px] font-bold">누적 거래 리포트</h1>
        </section>

        {loadState !== 'ready' && (
          <ReportStatus
            state={loadState}
            emptyMessage="아직 매매 기록이 없어요. 첫 매매를 기록해 보세요."
            onRetry={handleRetry}
          />
        )}

        {loadState === 'ready' && report && (
          <>
            <Box>
              <TotalResult summary={report.summary} />
            </Box>
            <Box>
              <YieldTrend profitRateTrendSeries={report.profitRateTrendSeries} />
            </Box>
            <Box>
              <DeepAnalysis aiAnalysis={report.aiAnalysis} />
            </Box>
            <Box>
              <SectorPerformance sectorPerformance={report.sectorPerformance} />
            </Box>
            <Box>
              <InvestmentStrategy strategies={report.strategies} />
            </Box>
          </>
        )}
      </div>
    </main>
  );
};

export default Statistics;
