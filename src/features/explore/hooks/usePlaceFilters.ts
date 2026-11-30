import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { FetchFilteredPlacesParams } from '../apis/placeApi';
import type { PlaceSortType } from '../../../types/type';
import { DEFAULT_PLACE_SORT, isPlaceSortType } from '../constants/sortOptions';

export function usePlaceFilters() {
  const [params, setParams] = useSearchParams();
  const pageParam = params.get('page') ?? '0';
  const page = /^\d+$/.test(pageParam) ? Number(pageParam) : 0;
  const sort = params.get('sort');
  const filters: Omit<FetchFilteredPlacesParams, 'coords'> = {
    category: params.get('category')?.trim() || '전체',
    tags: [...new Set(params.getAll('tags').filter(Boolean))],
    isPartnershipOnly: params.get('partnershipOnly') === 'true',
    sortType: isPlaceSortType(sort) ? sort : DEFAULT_PLACE_SORT,
    keyword: params.get('keyword')?.trim() ?? '',
    page: Number.isSafeInteger(page) && page >= 0 ? page : 0,
    size: 9,
  };

  const updateFilters = useCallback(
    (update: (next: URLSearchParams) => void, replace = false) => {
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          update(next);
          next.delete('page');
          return next;
        },
        { replace },
      );
    },
    [setParams],
  );

  const setCategory = (category: string) => {
    if (
      category === filters.category &&
      filters.tags.length === 0 &&
      filters.page === 0
    )
      return;
    updateFilters((next) => {
      next.set('category', category);
      next.delete('tags');
    });
  };

  const toggleTag = (tag: string) => {
    updateFilters((next) => {
      const values = next.getAll('tags');
      const nextTags = values.includes(tag)
        ? values.filter((value) => value !== tag)
        : [...values, tag];
      next.delete('tags');
      nextTags.forEach((value) => next.append('tags', value));
    });
  };

  const togglePartnership = () => {
    updateFilters((next) => {
      if (next.get('partnershipOnly') === 'true')
        next.delete('partnershipOnly');
      else next.set('partnershipOnly', 'true');
    });
  };

  const setSort = useCallback(
    (sortType: PlaceSortType, replace = false) => {
      updateFilters((next) => {
        if (sortType === DEFAULT_PLACE_SORT) next.delete('sort');
        else next.set('sort', sortType);
      }, replace);
    },
    [updateFilters],
  );

  const setPage = (nextPage: number) => {
    if (nextPage === filters.page) return;
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (nextPage > 0) next.set('page', String(nextPage));
      else next.delete('page');
      return next;
    });
  };

  return {
    filters,
    setCategory,
    toggleTag,
    togglePartnership,
    setSort,
    setPage,
  };
}
