import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '../../../lib/query/queryKeys';
import type { Review } from '../../../types/type';
import { useAuth } from '../../../hooks/useAuth';
import { addReviewLike, removeReviewLike } from '../apis/reviewApi';
import axios from 'axios';
import { toast } from 'react-toastify';

export const useReviewLike = (
  placeId: string,
  reviewId: number,
  initialLiked: boolean,
  initialLikeCount: number,
) => {
  const { session, isLoggedIn } = useAuth();
  const queryClient = useQueryClient();
  const pending = useRef(false);
  const [isLiked, setIsLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);

  useEffect(() => {
    if (isLoggedIn) {
      setIsLiked(initialLiked);
      setLikeCount(initialLikeCount);
    } else {
      setIsLiked(false);
      setLikeCount(initialLikeCount);
    }
  }, [isLoggedIn, initialLiked, initialLikeCount]);

  const handleLike = async () => {
    if (!session) {
      toast.error('로그인이 필요합니다.');
      return;
    }

    if (pending.current) return;
    pending.current = true;

    const prevLiked = isLiked;
    const prevLikeCount = likeCount;

    const nextLikeCount = prevLiked ? prevLikeCount - 1 : prevLikeCount + 1;
    setIsLiked(!prevLiked);
    setLikeCount(nextLikeCount);

    try {
      if (prevLiked) {
        await removeReviewLike(placeId, reviewId);
      } else {
        await addReviewLike(placeId, reviewId);
      }
      queryClient.setQueryData<Review[]>(
        queryKeys.session.placeReviews(session.cacheId, placeId),
        (reviews) =>
          reviews?.map((review) =>
            review.reviewId === reviewId
              ? { ...review, liked: !prevLiked, likeCount: nextLikeCount }
              : review,
          ),
      );
      void queryClient.invalidateQueries({
        queryKey: queryKeys.reviews.list(placeId),
      });
    } catch (err) {
      setIsLiked(prevLiked);
      setLikeCount(prevLikeCount);

      if (axios.isAxiosError(err) && err.response) {
        if (err.response.status === 401) {
          toast.error(err.message);
        } else {
          toast.error('리뷰 좋아요 처리 중 오류가 발생했습니다.');
        }
      } else {
        toast.error('알 수 없는 오류가 발생했습니다.');
      }
    } finally {
      pending.current = false;
    }
  };

  return { isLiked, likeCount, handleLike };
};
