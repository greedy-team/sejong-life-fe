import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../../lib/query/queryKeys';
import type { HotPlaceApiResponse } from '../model/types';
import { fetchHotPlaces } from '../api/hotPlaceApi';

export const useHotPlaces = () => {
  return useQuery<HotPlaceApiResponse>({
    queryKey: queryKeys.places.hot(),
    queryFn: () => fetchHotPlaces(),
    staleTime: 5 * 60 * 1000,
  });
};
