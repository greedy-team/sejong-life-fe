import { useQuery } from '@tanstack/react-query';
import { getMyPlaces } from '../apis/getMyPlaces';
import { useAuth } from '../../../hooks/useAuth';
import { queryKeys } from '../../../lib/query/queryKeys';

export function useMyPlacesQuery() {
  const { session } = useAuth();

  return useQuery({
    queryKey: queryKeys.session.favorites(session?.cacheId),
    queryFn: ({ signal }) => getMyPlaces(signal),
    enabled: !!session,
    staleTime: 30_000,
  });
}
