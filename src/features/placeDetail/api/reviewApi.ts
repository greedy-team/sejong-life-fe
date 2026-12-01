import type { Review, ReviewStats } from '../../../types/type';
import { api, authApi } from '../../../api/api';

export const getPlaceReview = async (
  placeId: string,
  isLoggedIn: boolean,
  signal?: AbortSignal,
): Promise<Review[]> => {
  const client = isLoggedIn ? authApi : api;
  const response = await client.get<{ data: Review[] }>(
    `/api/places/${encodeURIComponent(placeId)}/reviews`,
    { signal },
  );
  return response.data.data;
};

export const getReviewStats = async (
  placeId: string,
  signal?: AbortSignal,
): Promise<ReviewStats> => {
  const response = await api.get<{ data: ReviewStats }>(
    `/api/places/${encodeURIComponent(placeId)}/reviews/summary`,
    { signal },
  );
  return response.data.data;
};

export const addReviewLike = async (placeId: string, reviewId: number) => {
  try {
    const response = await authApi.post(
      `/api/places/${placeId}/reviews/${reviewId}/likes`,
    );
    return response.data;
  } catch (error) {
    console.error('리뷰 좋아요 추가 실패:', error);
    throw error;
  }
};

export const removeReviewLike = async (placeId: string, reviewId: number) => {
  try {
    const response = await authApi.delete(
      `/api/places/${placeId}/reviews/${reviewId}/likes`,
    );
    return response.data;
  } catch (error) {
    console.error('리뷰 좋아요 삭제 실패:', error);
    throw error;
  }
};

export const deleteReview = async (placeId: string, reviewId: number) => {
  try {
    const response = await authApi.delete(
      `/api/places/${placeId}/reviews/${reviewId}`,
    );
    return response;
  } catch (error) {
    console.error('리뷰 삭제 실패:', error);
    throw error;
  }
};
