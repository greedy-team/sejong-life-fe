import type { MyReview } from '../model/types';
import { authApi } from '../../../api/api';

export const getMyReview = async (
  signal?: AbortSignal,
): Promise<MyReview[]> => {
  const res = await authApi.get<{ data: MyReview[] }>('/api/mypage/reviews', {
    signal,
  });
  return res.data.data;
};
