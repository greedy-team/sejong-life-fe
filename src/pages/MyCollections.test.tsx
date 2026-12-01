import { fireEvent, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { expect, test } from 'vitest';
import { startSession } from '../lib/auth/session';
import { server } from '../mock/server';
import { renderWithProviders } from '../test/renderWithProviders';
import MyPlacesPage from './MyPlacesPage';
import MyReviewPage from './MyReviewPage';

test.each([
  {
    name: '저장한 장소',
    page: <MyPlacesPage />,
    url: '/api/places/favorites/me',
    loading: '저장한 장소를 불러오는 중',
    error: '저장한 장소를 불러오지 못했어요.',
    empty: '아직 저장한 장소가 없어요.',
  },
  {
    name: '내 리뷰',
    page: <MyReviewPage />,
    url: '/api/mypage/reviews',
    loading: '내 리뷰를 불러오는 중',
    error: '내 리뷰를 불러오지 못했어요.',
    empty: '아직 작성한 리뷰가 없어요.',
  },
])(
  '$name 조회의 로딩·실패·재시도 결과를 표시한다',
  async ({ page, url, loading, error, empty }) => {
    const payload = btoa(
      JSON.stringify({
        sub: '20260001',
        exp: Math.floor(Date.now() / 1000) + 60,
      }),
    ).replace(/=+$/, '');
    startSession(`test.${payload}.signature`);

    const response = Promise.withResolvers<void>();
    let attempts = 0;
    server.use(
      http.get(url, async () => {
        if (++attempts === 1) {
          await response.promise;
          return new HttpResponse(null, { status: 503 });
        }
        return HttpResponse.json({ data: [] });
      }),
    );

    renderWithProviders(page);
    expect(screen.getByRole('status')).toHaveTextContent(loading);
    expect(screen.queryByText(empty)).not.toBeInTheDocument();

    response.resolve();
    expect(await screen.findByRole('alert')).toHaveTextContent(error);
    expect(screen.queryByText(empty)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await screen.findByText(empty)).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  },
);
