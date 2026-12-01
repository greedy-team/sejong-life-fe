import { useQuery } from '@tanstack/react-query';
import type { CategoryListResponse, TagListResponse } from '../model/types';
import type { CategoryProps, TagProps } from '../../../types/place';
import { queryKeys } from '../../../lib/query/queryKeys';
import { fetchCategories, fetchCategoryTags } from '../api/filterApi';
import { fetchFilteredPlaces } from '../api/placeApi';
import type { FetchFilteredPlacesParams } from '../api/placeApi';
import { PLACE_SORT_TYPES } from '../constants/sortOptions';

export const useCategoryLists = () => {
  return useQuery<CategoryListResponse, Error, CategoryProps[]>({
    queryKey: queryKeys.categories.all,
    queryFn: () => fetchCategories(),
    select: (data) => [{ categoryId: 0, categoryName: '전체' }, ...data.data],
    staleTime: Infinity,
    gcTime: Infinity,
  });
};

export const useCategoryTagLists = (categoryId?: number, enabled = true) => {
  return useQuery<TagListResponse, Error, TagProps[]>({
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
