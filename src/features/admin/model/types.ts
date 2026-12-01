import type { ImageProps, TagProps } from '../../../types/place';

export interface LogStreamParams {
  studentId: string;
  role: string;
}

export interface LogEvent {
  timeout: number;
}

export interface AdminReview {
  reviewId: number;
  rating: number;
  userId: number;
  userName: string;
  studentId: string;
  content: string;
  likeCount: number;
  createdAt: string;
  placeId: number;
  placeName: string;
  images: ImageProps[];
  tags: TagProps[];
}

export interface AdminReviewsResponse {
  message: string;
  data: AdminReview[];
}

export interface UseAdminReviewStreamReturn {
  reviews: AdminReview[];
  isConnected: boolean;
  isLoading: boolean;
  error: Error | null;
  connect: (params: LogStreamParams) => void;
  disconnect: () => void;
  refresh: () => void;
  removeReview: (placeId: number, reviewId: number) => Promise<void>;
}

export interface PlaceLookUpItemResponseProps {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}

export interface PlaceLookUpItemResponse {
  message: string;
  data: PlaceLookUpItemResponseProps[];
}

export interface PlaceUrlResponseProps {
  kakaoUrl: string;
  naverUrl: string;
  googleUrl: string;
}

export interface PlaceUrlResponse {
  message: string;
  data: PlaceUrlResponseProps;
}
