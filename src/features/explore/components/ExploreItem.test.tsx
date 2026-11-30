import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { expect, test } from 'vitest';
import { server } from '../../../mock/server';
import { renderWithProviders } from '../../../test/renderWithProviders';
import ExploreItem from './ExploreItem';

test.each(['/explore', '/explore?page=abc'])(
  '%s에서 전체 카테고리 첫 페이지를 요청한다',
  async (path) => {
    let params: URLSearchParams | undefined;
    server.use(
      http.get('/api/places', ({ request }) => {
        params = new URL(request.url).searchParams;
        return HttpResponse.json({
          data: {
            places: [],
            page: {
              page: 0,
              size: 9,
              totalElements: 0,
              totalPages: 0,
              hasNext: false,
            },
          },
        });
      }),
    );

    renderWithProviders(<ExploreItem />, [path]);

    expect(
      await screen.findByText('조건에 맞는 장소가 없습니다.'),
    ).toBeInTheDocument();
    expect(params?.get('category')).toBe('전체');
    expect(params?.get('page')).toBe('0');
  },
);
