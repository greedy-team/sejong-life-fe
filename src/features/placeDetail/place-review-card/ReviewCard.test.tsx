import { screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import { renderWithProviders } from '../../../test/renderWithProviders';
import type { Review } from '../model/types';
import ReviewCard from './ReviewCard';

const mockReview: Review = {
  reviewId: 1,
  liked: false,
  isAuthor: false,
  userId: 1,
  studentId: 21011111,
  rating: 4,
  content:
    '정말 맛있는 카페였어요! 크로와상이 특히 바삭하고 맛있었습니다. 인테리어도 예쁘고 직원분들도 친절하셨어요. 다음에도 또 올 예정입니다.',
  likeCount: 24,
  createdAt: '2025-08-21T14:35:50.123456',
  images: [
    { imageId: 1, url: '/review-1.jpg' },
    { imageId: 2, url: '/review-2.jpg' },
  ],
  tags: [
    { tagId: 1, tagName: '맛있어요' },
    { tagId: 2, tagName: '분위기좋음' },
    { tagId: 3, tagName: '친절해요' },
  ],
};

const renderReview = (review: Review) =>
  renderWithProviders(
    <ReviewCard review={review} placeId="1" onDelete={vi.fn()} />,
  );

describe('ReviewCard', () => {
  test('리뷰 정보와 태그를 렌더링한다', () => {
    renderReview(mockReview);

    expect(screen.getByText('21학번')).toBeInTheDocument();
    expect(screen.getByText('2025.08.21')).toBeInTheDocument();
    expect(screen.getByText(mockReview.content)).toBeInTheDocument();
    expect(screen.getByTestId('review-rating')).toBeInTheDocument();
    mockReview.tags.forEach((tag) =>
      expect(screen.getByText(`# ${tag.tagName}`)).toBeInTheDocument(),
    );
    expect(screen.getByRole('button', { name: /24/ })).toBeInTheDocument();
  });

  test('리뷰 사진을 모두 렌더링한다', () => {
    renderReview(mockReview);

    expect(
      screen.getAllByRole('button', { name: /리뷰 사진.*확대/ }),
    ).toHaveLength(2);
  });

  test('리뷰 사진이 없으면 사진을 표시하지 않는다', () => {
    renderReview({ ...mockReview, images: [] });

    expect(screen.queryAllByRole('img', { name: /리뷰 사진/ })).toHaveLength(0);
  });
});
