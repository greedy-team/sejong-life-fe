import { useQuery } from '@tanstack/react-query';
import type {
  Category,
  CategoryProps,
  Tag,
  TagProps,
} from '../../../types/type';
import { queryKeys } from '../../../lib/query/queryKeys';
import { fetchCategories, fetchCategoryTags } from '../apis/filterApi';
import { fetchFilteredPlaces } from '../apis/placeApi';
import type { FetchFilteredPlacesParams } from '../apis/placeApi';
import { PLACE_SORT_TYPES } from '../constants/sortOptions';

export const useCategoryLists = () => {
  return useQuery<Category, Error, CategoryProps[]>({
    queryKey: queryKeys.categories.all,
    queryFn: () => fetchCategories(),
    select: (data) => [{ categoryId: 0, categoryName: '전체' }, ...data.data],
    staleTime: Infinity,
    gcTime: Infinity,
  });
};

export const useCategoryTagLists = (categoryId?: number, enabled = true) => {
  return useQuery<Tag, Error, TagProps[]>({
    queryKey: categoryId
      ? [...queryKeys.tags.all, categoryId]
      : queryKeys.tags.all,
    queryFn: () => fetchCategoryTags(categoryId),
    enabled,
    select: (data) => data.data || [],
    staleTime: Infinity,
    gcTime: Infinity,
  });
};

export const useFilteredPlaces = (filters: FetchFilteredPlacesParams) => {
  const needsLocation = filters.sortType === PLACE_SORT_TYPES.DISTANCE;
  const params = {
    ...filters,
    tags: [...filters.tags].sort(),
    coords: needsLocation ? filters.coords : null,
  };

  return useQuery({
    queryKey: queryKeys.places.list(params),
    queryFn: ({ signal }) => fetchFilteredPlaces(params, signal),
    select: (response) => response.data,
    enabled: !needsLocation || Boolean(params.coords),
  });
};
