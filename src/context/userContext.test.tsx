import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router-dom';
import { expect, test, vi } from 'vitest';
import { authApi } from '../api/api';
import ProtectedRoute from '../components/share/ProtectedRoute';
import { useMyPlacesQuery } from '../features/myPage/queries/useMyPlacesQuery';
import { useAuth } from '../hooks/useAuth';
import { getSession, startSession } from '../lib/auth/session';
import { queryKeys } from '../lib/query/queryKeys';
import { server } from '../mock/server';
import { renderWithProviders } from '../test/renderWithProviders';

function tokenFor(subject: string, lifetimeSeconds = 60) {
  const payload = btoa(
    JSON.stringify({
      sub: subject,
      exp: Math.floor(Date.now() / 1000) + lifetimeSeconds,
    }),
  );
  return `test.${payload.replace(/=+$/, '')}.signature`;
}

function SavedPlaces() {
  const { data } = useMyPlacesQuery();
  const { endSession } = useAuth();

  return (
    <>
      <button type="button" onClick={endSession}>
        로그아웃
      </button>
      <p>{data?.[0]?.placeName}</p>
    </>
  );
}

test('로그아웃 및 계정 전환 후 이전 사용자의 저장 장소를 표시하지 않는다', async () => {
  const firstToken = tokenFor('20250001');
  const secondToken = tokenFor('20250002');
  server.use(
    http.get('/api/places/favorites/me', ({ request }) => {
      const header = request.headers.get('authorization');
      if (header === `Bearer ${firstToken}`)
        return HttpResponse.json({ data: [{ placeName: '첫 계정 장소' }] });
      if (header === `Bearer ${secondToken}`)
        return HttpResponse.json({ data: [{ placeName: '둘째 계정 장소' }] });
      return new HttpResponse(null, { status: 401 });
    }),
  );
  startSession(firstToken);
  const firstCache = getSession()?.cacheId;
  const { queryClient } = renderWithProviders(<SavedPlaces />);

  expect(await screen.findByText('첫 계정 장소')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '로그아웃' }));
  expect(screen.queryByText('첫 계정 장소')).not.toBeInTheDocument();
  expect(
    queryClient.getQueryState(queryKeys.session.favorites(firstCache)),
  ).toBeUndefined();

  act(() => {
    localStorage.setItem('accessToken', secondToken);
    window.dispatchEvent(
      new StorageEvent('storage', {
        key: 'accessToken',
        storageArea: localStorage,
      }),
    );
  });
  expect(await screen.findByText('둘째 계정 장소')).toBeInTheDocument();
  expect(screen.queryByText('첫 계정 장소')).not.toBeInTheDocument();
});

test('토큰 만료 시 보호 화면에서 나가고 세션을 지운다', async () => {
  vi.useFakeTimers();
  startSession(tokenFor('20250001', 1));
  renderWithProviders(
    <Routes>
      <Route
        path="/mypage"
        element={<ProtectedRoute>보호 화면</ProtectedRoute>}
      />
      <Route path="/" element={<p>홈 화면</p>} />
    </Routes>,
    ['/mypage'],
  );

  expect(screen.getByText('보호 화면')).toBeInTheDocument();
  await act(async () => {
    vi.advanceTimersByTime(1000);
  });
  expect(screen.getByText('홈 화면')).toBeInTheDocument();
  expect(getSession()).toBeNull();
  expect(localStorage.getItem('accessToken')).toBeNull();
});

test('이전 계정 요청의 401은 새 계정 세션을 지우지 않는다', async () => {
  const reply = Promise.withResolvers<void>();
  const received = vi.fn();
  server.use(
    http.get('/api/users', async () => {
      received();
      await reply.promise;
      return new HttpResponse(null, { status: 401 });
    }),
  );

  startSession(tokenFor('20250001'));
  const request = authApi.get('/api/users').catch((error: unknown) => error);
  try {
    await waitFor(() => expect(received).toHaveBeenCalledTimes(1));
    startSession(tokenFor('20250002'));
  } finally {
    reply.resolve();
  }

  expect(await request).toMatchObject({ response: { status: 401 } });
  expect(getSession()?.studentId).toBe('20250002');
});

test('현재 계정 요청의 401은 세션을 종료한다', async () => {
  server.use(
    http.get('/api/users', () => new HttpResponse(null, { status: 401 })),
  );

  startSession(tokenFor('20250001'));
  await expect(authApi.get('/api/users')).rejects.toMatchObject({
    response: { status: 401 },
  });
  expect(getSession()).toBeNull();
});

test('새로고침 시 이미 만료된 토큰을 제거한다', () => {
  localStorage.setItem('accessToken', tokenFor('20250001', -1));
  renderWithProviders(<p>홈 화면</p>);

  expect(getSession()).toBeNull();
  expect(localStorage.getItem('accessToken')).toBeNull();
});
