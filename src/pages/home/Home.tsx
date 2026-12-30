import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import Header from '@components/header/Header';
import Box from '@components/box/Box';

import calenderIcon from '@assets/common/calender.svg';
import aiIcon from '@assets/common/ai.svg';

import WritePromptCard from '@shared/components/home/WritePromptCard';
import RoutineCard from '@shared/components/home/RoutineCard';
//import BadgeCard from '@shared/components/home/BadgeCard';
import CumulativeReportCard, {
  type CumulativeStatItem,
} from '@shared/components/home/CumulativeReportCard';
import LinkCard from '@shared/components/home/LinkCard';
import Greeting from '@shared/components/home/Greeting';

import historyIcon from '@assets/home/history.svg';
import { getHomeApi, type HomePayload } from '@shared/apis/home/homeApi';

const ROUTINE_ITEMS = [
  '분산투자로 리스크를 관리하라',
  '장기적인 관점으로 오래하라',
  '자신이 잘 이해하는 곳에만 투자하라',
];

const HISTORY_LEFT_ICON = <img src={historyIcon} alt="" className="h-5 w-5" aria-hidden="true" />;

const Home = () => {
  const navigate = useNavigate();

  const d = new Date();
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  const todayLabel = `${d.getMonth() + 1}월 ${d.getDate()}일 ${weekdays[d.getDay()]}요일`;

  const [homeData, setHomeData] = useState<HomePayload | null>(null);
  const [isHomeError, setIsHomeError] = useState(false);

  useEffect(() => {
    const fetchHome = async () => {
      try {
        const data = await getHomeApi();
        setHomeData(data);
      } catch (err) {
        console.error('홈 데이터 조회 실패:', err);
        setIsHomeError(true);
      }
    };
    fetchHome();
  }, []);

  const cumulativeData = homeData?.cumulativeReport.data;
  const cumulativeItems: CumulativeStatItem[] = cumulativeData
    ? [
        { label: '총 거래 횟수', value: `${cumulativeData.totalTradeCount}회` },
        { label: '수익실현 비율', value: `${Number(cumulativeData.winRate).toFixed(1)}%` },
        {
          label: '누적 손익',
          value: `${cumulativeData.totalProfit.toLocaleString()}원`,
          variant: 'primary',
        },
        { label: '평균 수익률', value: `${Number(cumulativeData.avgReturnRate).toFixed(2)}%` },
      ]
    : [];

  // 실적이 없을 때 숫자 대신 보여줄 문구
  const getCumulativeMessage = () => {
    if (isHomeError) return '누적 리포트를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';
    if (!homeData) return '누적 리포트를 불러오는 중이에요.';
    return '아직 매매 기록이 없어요. 첫 매매를 기록해 보세요.';
  };

  return (
    <main className="min-h-screen w-full bg-[#F8F9FA] pb-10">
      <Header pageName="Home" />

      <div className="flex flex-col gap-5 px-5 pt-6">
        <Greeting />

        <Box>
          <WritePromptCard
            todayLabel={todayLabel}
            calendarIconSrc={calenderIcon}
            onWrite={() => navigate('/write')}
            message={homeData?.todayMood.message ?? undefined}
          />
        </Box>

        <Box>
          <RoutineCard iconSrc={aiIcon} items={ROUTINE_ITEMS} />
        </Box>

        {/*
          <Box>
            <BadgeCard title="탐험가" subtitle="20개 이상 종목 보유" />
          </Box>
        */}

        <Box>
          <CumulativeReportCard
            items={cumulativeItems}
            emptyMessage={getCumulativeMessage()}
            onMore={() => navigate('/statistics')}
          />
        </Box>

        <Box className="cursor-pointer">
          <button
            className="flex w-full items-center justify-between p-5 text-left"
            onClick={() => navigate('/history')}
          >
            <LinkCard label="이전 매매 보러가기" leftIcon={HISTORY_LEFT_ICON} />
          </button>
        </Box>
      </div>
    </main>
  );
};

export default Home;
