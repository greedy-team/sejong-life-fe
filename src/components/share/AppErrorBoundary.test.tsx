import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import AppErrorBoundary from './AppErrorBoundary';

function BrokenPage(): never {
  throw new Error('페이지 로딩 실패');
}

it('렌더링 오류가 나면 복구 방법을 표시한다', () => {
  render(
    <AppErrorBoundary>
      <BrokenPage />
    </AppErrorBoundary>,
    { onCaughtError: () => {} },
  );

  expect(screen.getByRole('heading')).toHaveTextContent(
    '화면을 불러오지 못했어요',
  );
  expect(screen.getByRole('button', { name: '다시 불러오기' })).toHaveFocus();
  expect(screen.getByRole('link', { name: '홈으로 가기' })).toHaveAttribute(
    'href',
    '/',
  );
});
