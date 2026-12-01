export interface CategoryProps {
  categoryId: number;
  categoryName: string;
}

export interface TagProps {
  tagId: number;
  tagName: string;
}

export interface PlaceProps {
  placeId: number;
  placeName: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  mainImageUrl: string;
  categories: CategoryProps[];
  tags: TagProps[];
  viewCount: number;
  reviewCount: number;
  isPartnership: boolean;
  partnershipContent?: string;
}

export interface PageInfo {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
}

export interface ImageProps {
  imageId: number;
  url: string;
}
