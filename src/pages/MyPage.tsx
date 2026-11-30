import ProfileCard from '../components/myPage/ProfileCard';
import MyReviews from '../components/myPage/MyReviews';
import LikePlaces from '../components/myPage/LikePlaces';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { getSession } from '../lib/auth/session';
import { queryKeys } from '../lib/query/queryKeys';
import RequestError from '../components/share/RequestError';
import { getMyProfile } from '../features/myPage/apis/getMyProfile';
import deleteUser from '../features/myPage/apis/deleteUser';
import { toast } from 'react-toastify';
import axios from 'axios';

function MyPage() {
  const { session, endSession } = useAuth();
  const navigate = useNavigate();
  const {
    data: myProfile,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: queryKeys.session.profile(session?.cacheId),
    queryFn: ({ signal }) => getMyProfile(signal),
    enabled: !!session,
  });

  const handleLogout = () => {
    endSession();
    navigate('/', { replace: true });
  };

  const deletion = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      if (getSession()?.cacheId !== session?.cacheId) return;
      endSession();
      toast.success('탈퇴 되었습니다.');
      navigate('/', { replace: true });
    },
    onError: (error) => {
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message ?? '회원 탈퇴에 실패했습니다.');
    },
  });

  const handleMembershipCancellation = () => {
    if (
      !session ||
      deletion.isPending ||
      !window.confirm('정말 탈퇴하시겠습니까?')
    )
      return;
    if (getSession()?.cacheId === session.cacheId) deletion.mutate();
  };

  return (
    <div className="0 mx-auto mt-30 flex w-[85%] flex-col gap-8 lg:w-[60%] lg:gap-8">
      {isLoading && <p role="status">유저 정보를 불러오는 중...</p>}
      {isError && (
        <RequestError onRetry={() => refetch()}>
          유저 정보를 불러오지 못했어요.
        </RequestError>
      )}
      {myProfile && (
        <>
          <ProfileCard myProfile={myProfile} />
          <div className="grid grid-cols-2 gap-5 lg:gap-8">
            <MyReviews reviewCount={myProfile.reviewCount} />
            <LikePlaces favoriteCount={myProfile.favoriteCount} />
          </div>
        </>
      )}

      <div className="mt-15 flex flex-col gap-3 text-xs">
        <button
          onClick={() => handleLogout()}
          className="cursor-pointer lg:text-xl"
        >
          로그아웃하기
        </button>
        {myProfile && (
          <button
            onClick={handleMembershipCancellation}
            disabled={deletion.isPending}
            className="cursor-pointer text-gray-400 lg:text-xl"
          >
            탈퇴하기
          </button>
        )}
      </div>
    </div>
  );
}

export default MyPage;
