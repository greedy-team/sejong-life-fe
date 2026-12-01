import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../../lib/query/queryKeys';
import type { TagListResponse } from '../../explore/model/types';
import { fetchCategoryTags } from '../../explore/api/filterApi';

export const useTagLists = () => {
  return useQuery<TagListResponse>({
    queryKey: queryKeys.tags.all,
    queryFn: () => fetchCategoryTags(),
    staleTime: Infinity,
    gcTime: Infinity,
  });
};
