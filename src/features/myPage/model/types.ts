import type { ImageProps, TagProps } from '../../../types/place';

export type MyReview = {
  reviewId: number;
  rating: number;
  userId: number;
  userName: string;
  studentId: string;
  content: string;
  likeCount: number;
  createdAt: string;
  images: ImageProps[];
  tags: TagProps[];
  isAuthor: boolean;
  place: { placeId: number; placeName: string };
};
