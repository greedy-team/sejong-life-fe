import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { renderWithProviders } from '../../../test/renderWithProviders';
import CategoryFilter from './CategoryFilter';

describe('CategoryFilter', () => {
  test('카테고리가 없으면 전체가 활성화된다', async () => {
    renderWithProviders(<CategoryFilter />, ['/explore']);

    expect(await screen.findByRole('button', { name: '전체' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: '식당' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  test('주소의 카테고리를 반영하고 다른 카테고리를 선택할 수 있다', async () => {
    renderWithProviders(<CategoryFilter />, ['/explore?category=식당']);

    const restaurant = await screen.findByRole('button', { name: '식당' });
    const cafe = screen.getByRole('button', { name: '카페' });
    expect(restaurant).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(cafe);

    expect(cafe).toHaveAttribute('aria-pressed', 'true');
    expect(restaurant).toHaveAttribute('aria-pressed', 'false');
  });
});
