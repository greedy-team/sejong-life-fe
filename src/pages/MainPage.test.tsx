import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { expect, it } from 'vitest';
import { server } from '../mock/server';
import { renderWithProviders } from '../test/renderWithProviders';
import MainPage from './MainPage';

it('홈 카테고리와 룰렛을 직접 열 수 있는 링크로 제공한다', async () => {
  server.use(
    http.get('*/api/places/hot', () => HttpResponse.json({ data: [] })),
  );
  renderWithProviders(<MainPage />);

  await screen.findByRole('heading', { name: 'Hot Places' });

  for (const category of [
    '전체',
    '식당',
    '카페',
    '생활/문화',
    '쇼핑',
    '여가',
  ]) {
    expect(
      screen.getByRole('link', { name: category, exact: true }),
    ).toHaveAttribute(
      'href',
      `/explore?category=${encodeURIComponent(category)}`,
    );
  }
  expect(screen.getByRole('link', { name: '룰렛' })).toHaveAttribute(
    'href',
    '/roulette',
  );
});
