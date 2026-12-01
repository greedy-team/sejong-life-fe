import { queryOptions, useQuery } from '@tanstack/react-query';
import { getMyPlaces } from '../api/getMyPlaces';
import { useAuth } from '../../../hooks/useAuth';
import { queryKeys } from '../../../lib/query/queryKeys';

export function myPlacesQueryOptions(cacheId: number | undefined) {
  return queryOptions({
    queryKey: queryKeys.session.favorites(cacheId),
    queryFn: ({ signal }) => getMyPlaces(signal),
    enabled: cacheId !== undefined,
    staleTime: 30_000,
  });
}

export function useMyPlacesQuery() {
  const { session } = useAuth();
  return useQuery(myPlacesQueryOptions(session?.cacheId));
}
