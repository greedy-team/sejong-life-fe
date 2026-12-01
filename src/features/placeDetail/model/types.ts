import type { CategoryProps, ImageProps, TagProps } from '../../../types/place';

interface MapProps {
  naverMap: string;
  kakaoMap: string;
  googleMap: string;
}

export interface DetailPlaceProps {
  id: number;
  name: string;
  images: ImageProps[];
  categories: CategoryProps[];
  tags: TagProps[];
  viewCount: number;
  mapLinks: MapProps;
  isPartnership: boolean;
  partnershipContent: string;
}

export interface PlaceDetailResponse {
  message: string;
  data: DetailPlaceProps;
}

export type Review = {
  reviewId: number;
  userId: number;
  studentId: number;
  rating: number;
  liked: boolean;
  content: string;
  likeCount: number;
  createdAt: string;
  images: ImageProps[];
  tags: TagProps[];
  isAuthor: boolean;
};

export type ReviewStats = {
  reviewCount: number;
  averageRate: number;
  ratingDistribution: {
    '5': number;
    '4': number;
    '3': number;
    '2': number;
    '1': number;
  };
};
