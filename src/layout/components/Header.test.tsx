import { screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '../../test/renderWithProviders';
import Header from './Header';

describe('Header', () => {
  it('홈 링크와 비로그인 사용자의 로그인 버튼을 렌더링한다', () => {
    renderWithProviders(<Header />);

    expect(screen.getByRole('link', { name: '로고 이미지' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(screen.getByRole('button', { name: /로그인/ })).toBeInTheDocument();
  });
});
