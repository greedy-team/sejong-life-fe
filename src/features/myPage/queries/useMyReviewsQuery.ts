import { useQuery } from '@tanstack/react-query';
import { getMyReview } from '../apis/myReviewApi';
import { useAuth } from '../../../hooks/useAuth';
import { queryKeys } from '../../../lib/query/queryKeys';

export function useMyReviewsQuery() {
  const { session } = useAuth();

  return useQuery({
    queryKey: queryKeys.session.reviews(session?.cacheId),
    queryFn: ({ signal }) => getMyReview(signal),
    enabled: !!session,
    staleTime: 30_000,
  });
}
