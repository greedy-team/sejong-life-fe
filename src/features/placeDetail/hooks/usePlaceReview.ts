import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from '../../../hooks/useAuth';
import { queryKeys } from '../../../lib/query/queryKeys';
import type { Review } from '../../../types/type';
import { deleteReview, getPlaceReview } from '../apis/reviewApi';

export const usePlaceReview = (id: string) => {
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const publicKey = queryKeys.reviews.list(id);
  const queryKey = session
    ? queryKeys.session.placeReviews(session.cacheId, id)
    : publicKey;
  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) => getPlaceReview(id, Boolean(session), signal),
    retry: false,
  });

  const deletion = useMutation({
    mutationFn: (reviewId: number) => deleteReview(id, reviewId),
    onSuccess: (_, reviewId) => {
      queryClient.setQueryData<Review[]>(queryKey, (reviews) =>
        reviews?.filter((review) => review.reviewId !== reviewId),
      );
      void queryClient.invalidateQueries({ queryKey: publicKey });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.reviews.summary(id),
      });
      if (session) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.session.reviews(session.cacheId),
        });
        void queryClient.invalidateQueries({
          queryKey: queryKeys.session.profile(session.cacheId),
        });
      }
      toast.success('리뷰가 삭제되었습니다.');
    },
    onError: (error) => {
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message ?? '리뷰 삭제에 실패했습니다.');
    },
  });

  const handleDeleteReview = (reviewId: number) => {
    if (deletion.isPending || !window.confirm('정말 삭제하시겠습니까?')) return;
    deletion.mutate(reviewId);
  };

  return { query, handleDeleteReview };
};
