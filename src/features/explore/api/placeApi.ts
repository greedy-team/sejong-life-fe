import type {
  Coordinates,
  PlaceListResponse,
  PlaceSortType,
} from '../model/types';
import { api } from '../../../api/api';
import { DEFAULT_PLACE_SORT, PLACE_SORT_TYPES } from '../constants/sortOptions';

export interface FetchFilteredPlacesParams {
  category: string;
  tags: string[];
  isPartnershipOnly: boolean;
  sortType: PlaceSortType;
  coords: Coordinates | null;
  keyword: string;
  page: number;
  size: number;
}

export const fetchFilteredPlaces = async (
  {
    category = '전체',
    tags = [],
    isPartnershipOnly = false,
    sortType = DEFAULT_PLACE_SORT,
    coords = null,
    keyword = '',
    page = 0,
    size = 9,
  }: Partial<FetchFilteredPlacesParams>,
  signal?: AbortSignal,
): Promise<PlaceListResponse> => {
  const params = new URLSearchParams({
    category,
    partnershipOnly: String(isPartnershipOnly),
    sortType,
    page: String(page),
    size: String(size),
  });

  tags.forEach((tag) => params.append('tags', tag));

  if (sortType === PLACE_SORT_TYPES.DISTANCE && coords) {
    params.set('latitude', String(coords.latitude));
    params.set('longitude', String(coords.longitude));
  }

  const trimmedKeyword = keyword.trim();
  if (trimmedKeyword) params.set('keyword', trimmedKeyword);

  const response = await api.get<PlaceListResponse>('/api/places', {
    params,
    signal,
  });
  return response.data;
};
