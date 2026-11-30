import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../../lib/query/queryKeys';
import { getPlaceDetails } from '../apis/placeDetailApi';

export const usePlaceDetail = (id = '') =>
  useQuery({
    queryKey: queryKeys.places.detail(id),
    queryFn: ({ signal }) => getPlaceDetails(id, signal),
    enabled: Boolean(id),
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
