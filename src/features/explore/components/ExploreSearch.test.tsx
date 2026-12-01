import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { useNavigate } from 'react-router-dom';
import { expect, test, vi } from 'vitest';
import { server } from '../../../mock/server';
import { renderWithProviders } from '../../../test/renderWithProviders';
import type { PlaceListResponse } from '../model/types';
import ExplorePage from '../../../pages/ExplorePage';

function placesResponse(names: string[], page: number, totalPages = 1) {
  return HttpResponse.json<PlaceListResponse>({
    message: '장소 목록 조회 성공',
    data: {
      places: names.map((placeName, index) => ({
        placeId: index + 1,
        placeName,
        mainImageUrl: '',
        categories: [],
        tags: [],
        isPartnership: false,
        viewCount: 0,
        reviewCount: 0,
      })),
      page: {
        page,
        size: 20,
        totalElements: names.length,
        totalPages,
        hasNext: page + 1 < totalPages,
      },
    },
  });
}

function SearchWithBack() {
  const navigate = useNavigate();
  return (
    <>
      <button type="button" onClick={() => navigate(-1)}>
        이전 화면
      </button>
      <ExplorePage />
    </>
  );
}

test('검색 결과를 페이지로 이동하고 뒤로 가기로 이전 결과를 복원한다', async () => {
  server.use(
    http.get('/api/places', ({ request }) => {
      const page = Number(new URL(request.url).searchParams.get('page'));
      return placesResponse(
        [page === 0 ? '첫 페이지 장소' : '다음 페이지 장소'],
        page,
        2,
      );
    }),
  );
  renderWithProviders(<SearchWithBack />, [
    '/explore?category=전체&keyword=건대',
  ]);

  expect(
    await screen.findByRole('heading', { name: '첫 페이지 장소' }),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '다음 페이지' }));
  expect(
    await screen.findByRole('heading', { name: '다음 페이지 장소' }),
  ).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '2' })).toHaveAttribute(
    'aria-current',
    'page',
  );

  fireEvent.click(screen.getByRole('button', { name: '이전 화면' }));
  expect(
    await screen.findByRole('heading', { name: '첫 페이지 장소' }),
  ).toBeInTheDocument();
});

test('서버에서 제휴 필터를 적용하고 결과가 없어도 해제할 수 있다', async () => {
  const requestParams =
    vi.fn<(partnershipOnly: string | null, page: string | null) => void>();
  server.use(
    http.get('/api/places', ({ request }) => {
      const params = new URL(request.url).searchParams;
      const partnershipOnly = params.get('partnershipOnly');
      requestParams(partnershipOnly, params.get('page'));
      return placesResponse(
        partnershipOnly === 'true' ? [] : ['검색된 장소'],
        Number(params.get('page')),
      );
    }),
  );
  renderWithProviders(<ExplorePage />, [
    '/explore?category=전체&keyword=카페&page=1',
  ]);

  expect(
    await screen.findByRole('heading', { name: '검색된 장소' }),
  ).toBeInTheDocument();
  const filter = screen.getByRole('button', { name: '제휴' });
  fireEvent.click(filter);
  expect(
    await screen.findByText("'카페'에 대한 검색 결과가 없습니다."),
  ).toBeInTheDocument();
  expect(filter).toHaveAttribute('aria-pressed', 'true');
  expect(requestParams).toHaveBeenCalledWith('true', '0');

  fireEvent.click(filter);
  expect(
    await screen.findByRole('heading', { name: '검색된 장소' }),
  ).toBeInTheDocument();
  expect(filter).toHaveAttribute('aria-pressed', 'false');
});

test('특수문자가 포함된 검색어가 보존되고 입력값이 뒤로 가기와 동기화된다', async () => {
  server.use(
    http.get('/api/places', ({ request }) => {
      const keyword = new URL(request.url).searchParams.get('keyword') ?? '';
      return placesResponse([`${keyword} 결과`], 0);
    }),
  );
  renderWithProviders(<SearchWithBack />, [
    '/explore?category=전체&keyword=카페',
  ]);

  expect(
    await screen.findByRole('heading', { name: '카페 결과' }),
  ).toBeInTheDocument();
  const input = screen.getByRole('textbox', { name: '장소 검색' });
  fireEvent.change(input, { target: { value: 'A&B#C' } });
  fireEvent.click(screen.getByRole('button', { name: '검색' }));

  expect(
    await screen.findByRole('heading', { name: 'A&B#C 결과' }),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '이전 화면' }));
  expect(
    await screen.findByRole('heading', { name: '카페 결과' }),
  ).toBeInTheDocument();
  expect(input).toHaveValue('카페');
});

test('이전 검색의 늦은 응답이 새 검색 결과를 덮어쓰지 않는다', async () => {
  const previousSearch = Promise.withResolvers<void>();
  const previousRequestStarted = vi.fn();
  server.use(
    http.get('/api/places', async ({ request }) => {
      const keyword = new URL(request.url).searchParams.get('keyword');
      if (keyword === '이전') {
        previousRequestStarted();
        await previousSearch.promise;
      }
      return placesResponse([`${keyword} 결과`], 0);
    }),
  );
  renderWithProviders(<ExplorePage />, ['/explore?category=전체&keyword=이전']);

  try {
    await waitFor(() =>
      expect(previousRequestStarted).toHaveBeenCalledTimes(1),
    );
    fireEvent.change(screen.getByRole('textbox', { name: '장소 검색' }), {
      target: { value: '새 검색' },
    });
    fireEvent.click(screen.getByRole('button', { name: '검색' }));
    expect(
      await screen.findByRole('heading', { name: '새 검색 결과' }),
    ).toBeInTheDocument();
  } finally {
    await act(async () => previousSearch.resolve());
  }

  expect(
    screen.queryByRole('heading', { name: '이전 결과' }),
  ).not.toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: '새 검색 결과' }),
  ).toBeInTheDocument();
});

test('카테고리 변경 시 검색어와 정렬을 보존하고 첫 페이지를 조회한다', async () => {
  const requestFilters = vi.fn();
  server.use(
    http.get('/api/places', ({ request }) => {
      const params = new URL(request.url).searchParams;
      requestFilters(
        params.get('category'),
        params.get('keyword'),
        params.get('sortType'),
        params.get('page'),
      );
      return placesResponse(['검색된 장소'], Number(params.get('page')), 3);
    }),
  );
  renderWithProviders(<ExplorePage />, [
    '/explore?category=전체&keyword=건대&sort=RATING&page=2',
  ]);

  expect(
    await screen.findByRole('heading', { name: '검색된 장소' }),
  ).toBeInTheDocument();
  fireEvent.click(await screen.findByRole('button', { name: '카페' }));

  await waitFor(() =>
    expect(requestFilters).toHaveBeenLastCalledWith(
      '카페',
      '건대',
      'RATING',
      '0',
    ),
  );
});
