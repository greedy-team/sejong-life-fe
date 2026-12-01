import type {
  CategoryProps,
  PageInfo,
  PlaceProps,
  TagProps,
} from '../../../types/place';

export interface CategoryListResponse {
  message: string;
  data: CategoryProps[];
}

export interface TagListResponse {
  message: string;
  data: TagProps[];
}

export type PlaceSortType =
  | 'REVIEW_COUNT'
  | 'RATING'
  | 'VIEW_COUNT'
  | 'DISTANCE';

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface PlaceListResponse {
  message: string;
  data: {
    places: PlaceProps[];
    page: PageInfo;
  };
}
