import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { deleteMyReview } from '../api/deleteMyReview';
import { useMyReviewsQuery } from '../queries/useMyReviewsQuery';
import { useAuth } from '../../../hooks/useAuth';
import { queryKeys } from '../../../lib/query/queryKeys';

const useMyReview = () => {
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const {
    data: myReviews = [],
    isLoading,
    isError,
    refetch,
  } = useMyReviewsQuery();

  const deleteMutation = useMutation({
    mutationFn: (reviewId: number) => deleteMyReview(reviewId),
    onSuccess: (_, reviewId) => {
      toast.success('리뷰가 삭제되었습니다.');

      queryClient.invalidateQueries({
        queryKey: queryKeys.session.reviews(session?.cacheId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.session.profile(session?.cacheId),
      });
      const placeId = myReviews.find((review) => review.reviewId === reviewId)
        ?.place.placeId;
      if (placeId !== undefined) {
        const id = String(placeId);
        queryClient.invalidateQueries({ queryKey: queryKeys.reviews.list(id) });
        queryClient.invalidateQueries({
          queryKey: queryKeys.reviews.summary(id),
        });
        if (session) {
          queryClient.invalidateQueries({
            queryKey: queryKeys.session.placeReviews(session.cacheId, id),
          });
        }
      }
    },
    onError: (err) => {
      console.error(err);
      toast.error('리뷰 삭제에 실패했습니다.');
    },
  });

  const handleDeleteMyReview = (reviewId: number) => {
    const ok = confirm('정말 삭제하시겠습니까?');
    if (!ok) return;
    deleteMutation.mutate(reviewId);
  };

  return {
    myReviews,
    isLoading,
    isError,
    refetch,
    handleDeleteMyReview,
    isDeleting: deleteMutation.isPending,
  };
};

export default useMyReview;
