import { useQuery } from '@tanstack/react-query';
import { fetchFilteredPlaces } from '../../explore/apis/placeApi';
import { queryKeys } from '../../../lib/query/queryKeys';

export const usePartnershipPlacesForMap = (
  categoryName: string,
  enabled: boolean,
) => {
  return useQuery({
    queryKey: queryKeys.places.partnershipMapByCategory(categoryName),
    queryFn: ({ signal }) =>
      fetchFilteredPlaces(
        { category: categoryName, isPartnershipOnly: true, size: 1000 },
        signal,
      ),
    enabled,
    select: (data) => {
      return data.data?.places ?? [];
    },
    staleTime: 5 * 60 * 1000,
  });
};
