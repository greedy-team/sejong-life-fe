import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, expect, test, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '../../mock/server';
import { renderWithProviders } from '../../test/renderWithProviders';
import KakaoMapView from './KaKaoMapView';

afterEach(() => vi.unstubAllGlobals());

const sdkScript = () =>
  document.querySelector<HTMLScriptElement>('script[data-kakao-maps]');

function List() {
  const { search } = useLocation();
  return <p>{new URLSearchParams(search).get('category')}</p>;
}

test('지도 키가 없을 때 원래 탐색 필터로 돌아갈 수 있다', () => {
  vi.stubEnv('VITE_KAKAO_JS_KEY', '');
  renderWithProviders(
    <Routes>
      <Route path="/map" element={<KakaoMapView />} />
      <Route path="/explore" element={<List />} />
    </Routes>,
    [{ pathname: '/map', state: { from: '/explore?category=카페' } }],
  );

  expect(screen.getByRole('alert')).toHaveTextContent(
    '현재 지도를 사용할 수 없어요.',
  );
  expect(screen.queryByText('지도를 불러오는 중...')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '목록 보기' }));
  expect(screen.getByText('카페')).toBeInTheDocument();
});

test('SDK 실패를 표시하고 재시도할 때 스크립트를 새로 로드한다', async () => {
  vi.stubEnv('VITE_KAKAO_JS_KEY', 'test-key');
  renderWithProviders(<KakaoMapView />, ['/map']);

  const first = sdkScript();
  if (!first) throw new Error('Expected a Kakao SDK script');
  fireEvent.error(first);

  expect(await screen.findByRole('alert')).toHaveTextContent(
    '지도를 불러오지 못했어요.',
  );
  expect(first).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
  await waitFor(() => expect(sdkScript()).not.toBeNull());
  const second = sdkScript();
  if (!second) throw new Error('Expected another Kakao SDK script');
  expect(second).not.toBe(first);
  fireEvent.error(second);
  await screen.findByRole('alert');
});

test('SDK 준비 후 좌표가 있는 제휴 장소의 마커를 표시한다', async () => {
  vi.stubEnv('VITE_KAKAO_JS_KEY', 'test-key');
  const addMarkers = vi.fn();
  const requestPartnership = vi.fn();
  const clear = vi.fn();
  class Marker {}
  vi.stubGlobal('kakao', {
    maps: {
      Map: class {},
      LatLng: class {},
      Marker,
      MarkerImage: class {},
      Size: class {},
      Point: class {},
      MarkerClusterer: class {
        addMarkers = addMarkers;
        clear = clear;
      },
      event: { addListener: vi.fn(), removeListener: vi.fn() },
    },
  });
  server.use(
    http.get('/api/places', ({ request }) => {
      requestPartnership(
        new URL(request.url).searchParams.get('partnershipOnly'),
      );
      return HttpResponse.json({
        data: {
          places: [
            { placeId: 1, latitude: 37.55, longitude: 127.07 },
            { placeId: 2 },
          ],
        },
      });
    }),
  );
  const { unmount } = renderWithProviders(<KakaoMapView />, ['/map']);

  await waitFor(() =>
    expect(addMarkers).toHaveBeenCalledWith([expect.any(Marker)]),
  );
  expect(requestPartnership).toHaveBeenCalledWith('true');
  expect(screen.queryByText('지도를 불러오는 중...')).not.toBeInTheDocument();

  unmount();
  expect(clear).toHaveBeenCalled();
});
