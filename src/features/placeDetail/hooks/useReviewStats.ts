import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../../lib/query/queryKeys';
import { getReviewStats } from '../apis/reviewApi';

export const useReviewStats = (id: string) =>
  useQuery({
    queryKey: queryKeys.reviews.summary(id),
    queryFn: ({ signal }) => getReviewStats(id, signal),
    retry: false,
  });
