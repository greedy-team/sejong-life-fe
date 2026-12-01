import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../../../lib/query/queryKeys';
import type { Tag } from '../../../types/type';
import { fetchCategoryTags } from '../../explore/api/filterApi';

export const useTagLists = () => {
  return useQuery<Tag>({
    queryKey: queryKeys.tags.all,
    queryFn: () => fetchCategoryTags(),
    staleTime: Infinity,
    gcTime: Infinity,
  });
};
