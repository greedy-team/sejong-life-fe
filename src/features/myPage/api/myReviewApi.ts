import type { MyReview } from '../../../types/type';
import { authApi } from '../../../api/api';

export const getMyReview = async (
  signal?: AbortSignal,
): Promise<MyReview[]> => {
  const res = await authApi.get('/api/mypage/reviews', { signal });
  return res.data.data;
};
