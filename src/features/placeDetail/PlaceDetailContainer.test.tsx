import { fireEvent, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { expect, test } from 'vitest';
import { server } from '../../mock/server';
import { renderWithProviders } from '../../test/renderWithProviders';
import PlaceDetailContainer from './PlaceDetailContainer';

const placeRoutes = (
  <Routes>
    <Route path="/detail/:id" element={<PlaceDetailContainer />} />
  </Routes>
);

test('리뷰 요약 조회에 실패해도 장소와 리뷰는 표시되고 요약만 재시도할 수 있다', async () => {
  let attempts = 0;
  server.use(
    http.get('/api/places/1/reviews/summary', () => {
      if (++attempts === 1) return new HttpResponse(null, { status: 503 });
      return HttpResponse.json({
        data: {
          reviewCount: 10,
          averageRate: 4.5,
          ratingDistribution: { '1': 1, '2': 0, '3': 1, '4': 3, '5': 5 },
        },
      });
    }),
  );
  renderWithProviders(placeRoutes, ['/detail/1']);

  expect(
    await screen.findByRole('heading', { name: '그리디 카페' }),
  ).toBeInTheDocument();
  expect(await screen.findByRole('alert')).toHaveTextContent(
    '리뷰 요약을 불러오지 못했어요.',
  );
  expect(
    await screen.findByText('음료는 괜찮았는데, 조금 시끄러웠어요.'),
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
  expect(await screen.findByText('총 10개의 리뷰')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('삭제되거나 존재하지 않는 장소에서 목록으로 돌아갈 수 있다', async () => {
  renderWithProviders(placeRoutes, ['/detail/0']);

  expect(await screen.findByRole('alert')).toHaveTextContent(
    '존재하지 않는 장소입니다.',
  );
  expect(screen.getByRole('link', { name: '장소 목록 보기' })).toHaveAttribute(
    'href',
    '/explore',
  );
});
