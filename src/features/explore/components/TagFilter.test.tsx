import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import { useLocation } from 'react-router-dom';
import { renderWithProviders } from '../../../test/renderWithProviders';
import TagFilter from './TagFilter';

function CurrentFilters() {
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  return (
    <output data-testid="filters">
      {params.get('page') ?? '첫 페이지'} {params.getAll('tags').join(',')}
    </output>
  );
}

describe('TagFilter', () => {
  test('카테고리별 태그를 로드하고 선택이 바뀌면 첫 페이지로 돌아간다', async () => {
    renderWithProviders(
      <>
        <TagFilter />
        <CurrentFilters />
      </>,
      ['/explore?category=카페&page=2'],
    );

    const quietTag = await screen.findByRole('button', { name: '# 조용한' });
    expect(
      screen.queryByRole('button', { name: '# 분위기 좋은' }),
    ).not.toBeInTheDocument();
    expect(quietTag).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(quietTag);
    expect(quietTag).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('filters')).toHaveTextContent('첫 페이지 조용한');

    fireEvent.click(quietTag);
    expect(quietTag).toHaveAttribute('aria-pressed', 'false');
  });
});
