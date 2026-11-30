import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { postReview } from '../api/postReviewApi';
import { queryKeys } from '../../../lib/query/queryKeys';
import { useAuth } from '../../../hooks/useAuth';
import { getSession } from '../../../lib/auth/session';

export const useCreateReview = (placeId: number) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { session } = useAuth();
  const id = String(placeId);

  return useMutation({
    mutationFn: (formData: FormData) => postReview(placeId, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.reviews.list(id),
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.places.detail(id),
      });

      queryClient.invalidateQueries({
        queryKey: queryKeys.reviews.summary(id),
      });
      if (session) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.session.placeReviews(session.cacheId, id),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.session.reviews(session.cacheId),
        });
        queryClient.invalidateQueries({
          queryKey: queryKeys.session.profile(session.cacheId),
        });
      }

      if (getSession()?.cacheId === session?.cacheId) {
        toast.success('리뷰가 성공적으로 등록되었습니다!');
        navigate(`/detail/${placeId}`);
      }
    },
    onError: (error) => {
      console.error(error);
      toast.error('필수 항목을 입력해주세요.');
    },
  });
};
