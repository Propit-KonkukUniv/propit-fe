import { useNavigate } from 'react-router-dom';
import Box from '@components/box/Box';

export type ReportLoadState = 'loading' | 'ready' | 'empty' | 'error';

interface ReportStatusProps {
  state: Exclude<ReportLoadState, 'ready'>;
  emptyMessage: string;
  onRetry: () => void;
}

/** 리포트를 보여줄 수 없을 때 그 이유를 알려준다. */
const ReportStatus = ({ state, emptyMessage, onRetry }: ReportStatusProps) => {
  const navigate = useNavigate();

  const messages = {
    loading: '리포트를 만들고 있어요. 조금 걸릴 수 있어요.',
    empty: emptyMessage,
    error: '리포트를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.',
  };

  return (
    <Box>
      <div className="flex flex-col items-center gap-5 px-5 py-12 text-center" role="status">
        {state === 'loading' && (
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#DCE0FF] border-t-[#646BFA]" />
        )}
        <p className="text-[13px] text-gray-600">{messages[state]}</p>
        {state !== 'loading' && (
          <button
            type="button"
            className="rounded-[10px] bg-[#646BFA] px-5 py-3 text-[13px] font-semibold text-white"
            onClick={state === 'error' ? onRetry : () => navigate('/write')}
          >
            {state === 'error' ? '다시 시도' : '매매 기록하기'}
          </button>
        )}
      </div>
    </Box>
  );
};

export default ReportStatus;
