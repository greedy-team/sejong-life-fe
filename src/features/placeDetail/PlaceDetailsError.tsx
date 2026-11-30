import axios from 'axios';
import { Link } from 'react-router-dom';
import RequestError from '../../components/share/RequestError';

interface PlaceDetailsErrorProps {
  error: unknown;
  onRetry: () => void;
}

export default function PlaceDetailsError({
  error,
  onRetry,
}: PlaceDetailsErrorProps) {
  const notFound = axios.isAxiosError(error) && error.response?.status === 404;

  return (
    <div className="flex flex-col items-center">
      <RequestError onRetry={notFound ? undefined : onRetry}>
        {notFound
          ? '존재하지 않는 장소입니다.'
          : '장소 정보를 불러오지 못했어요.'}
      </RequestError>
      <Link
        to="/explore"
        className="rounded-lg bg-[#8BE34A] px-4 py-2 font-semibold text-[#354052]"
      >
        장소 목록 보기
      </Link>
    </div>
  );
}
