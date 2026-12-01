import { useEffect, useRef, useState } from 'react';
import { loadKakaoMap } from '../../lib/map/loadKakaoMap';
import MapNavigateButton from '../share/MapNavigateButton';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePartnershipPlacesForMap } from '../../features/map/hooks/usePartnershipPlacesForMap';
import { ICONS } from '../../features/share/constants/icons';
import { PartnershipPlaceCard } from './PartnershipPlaceCard';
import MapCategorySelector from './MapCategorySelector';
import type { PlaceProps } from '../../types/place';
import RequestError from '../share/RequestError';

type Props = {
  lat?: number;
  lng?: number;
  level?: number;
};

const DEFAULT_MAP_CENTER = { lat: 37.5499, lng: 127.0738 };
const MY_LOCATION_OVERLAY_CONTENT = `
  <div style="
    position: relative;
    width: 36px;
    height: 36px;
  ">
    <div style="
      position: absolute;
      width: 36px;
      height: 36px;
      background: rgba(66,133,244,0.25);
      border-radius: 50%;
    "></div>

    <div style="
      position: absolute;
      top: 10px;
      left: 10px;
      width: 16px;
      height: 16px;
      background: #4285F4;
      border: 2px solid white;
      border-radius: 50%;
    "></div>
  </div>
`;

export default function KakaoMapView({
  lat = DEFAULT_MAP_CENTER.lat,
  lng = DEFAULT_MAP_CENTER.lng,
  level = 4,
}: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const kakaoRef = useRef<Awaited<ReturnType<typeof loadKakaoMap>> | null>(
    null,
  );
  type Maps = NonNullable<typeof kakaoRef.current>['maps'];
  const mapObjRef = useRef<InstanceType<Maps['Map']> | null>(null);
  const clustererRef = useRef<InstanceType<Maps['MarkerClusterer']> | null>(
    null,
  );
  const myOverlayLocationRef = useRef<InstanceType<
    Maps['CustomOverlay']
  > | null>(null);

  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [selectedPlace, setSelectedPlace] = useState<PlaceProps | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  const appKey = (
    import.meta.env.VITE_KAKAO_JS_KEY as string | undefined
  )?.trim();
  const navigate = useNavigate();
  const location = useLocation();
  const from: unknown = location.state?.from;
  const listPath =
    typeof from === 'string' &&
    (from === '/explore' || from.startsWith('/explore?'))
      ? from
      : '/explore';
  const {
    data: places,
    isError: placesError,
    refetch,
  } = usePartnershipPlacesForMap(selectedCategory, mapReady);

  const moveToMyLocation = () => {
    const map = mapObjRef.current;
    const kakao = kakaoRef.current;
    if (!mapReady || !map || !kakao) return;

    if (!navigator.geolocation) {
      alert('이 브라우저는 위치 기능을 지원하지 않아요!');
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (mapObjRef.current !== map) return;
        const { latitude, longitude } = pos.coords;

        const latlng = new kakao.maps.LatLng(latitude, longitude);

        map.setCenter(latlng);
        map.setLevel(3);

        if (myOverlayLocationRef.current) {
          myOverlayLocationRef.current.setPosition(latlng);
        } else {
          myOverlayLocationRef.current = new kakao.maps.CustomOverlay({
            position: latlng,
            content: MY_LOCATION_OVERLAY_CONTENT,
            yAnchor: 0.5,
          });
          myOverlayLocationRef.current.setMap(map);
        }

        setIsLocating(false);
      },
      (err) => {
        if (mapObjRef.current !== map) return;
        setIsLocating(false);

        if (err.code === err.PERMISSION_DENIED) {
          alert('위치 권한이 거부되어 내 위치로 이동할 수 없어요.');
        } else {
          alert('위치 정보를 가져오지 못했어요. 잠시 후 시도해주세요.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 8000,
      },
    );
  };

  useEffect(() => {
    const element = mapRef.current;
    if (!appKey || !element) return;

    let cancelled = false;
    let removeMapListener: (() => void) | undefined;
    setMapReady(false);
    setIsLocating(false);

    loadKakaoMap(appKey)
      .then((kakao) => {
        if (cancelled) return;

        const center = new kakao.maps.LatLng(lat, lng);
        const map = new kakao.maps.Map(element, { center, level });
        const clusterer = new kakao.maps.MarkerClusterer({
          map: map, // 마커들이 클러스터링 될 지도 객체
          averageCenter: true, // 클러스터에 포함된 마커들의 평균 위치를 클러스터 마커 위치로 설정
          minLevel: 3, // 클러스터 할 최소 지도 레벨
          gridSize: 10,
          styles: [
            {
              width: '45px',
              height: '45px',
              background: '#8BE34A',
              borderRadius: '50%',
              color: '#354052',
              textAlign: 'center',
              lineHeight: '40px',
              fontWeight: 'bold',
              boxShadow: '0 0 0 10px rgba(139,227,74,0.55)',
            },
          ],
        });
        const closeCard = () => setSelectedPlace(null);
        kakao.maps.event.addListener(map, 'click', closeCard);
        removeMapListener = () =>
          kakao.maps.event.removeListener(map, 'click', closeCard);

        kakaoRef.current = kakao;
        mapObjRef.current = map;
        clustererRef.current = clusterer;
        setMapReady(true);
      })
      .catch(() => {
        if (!cancelled) setMapError(true);
      });

    return () => {
      cancelled = true;
      removeMapListener?.();
      myOverlayLocationRef.current?.setMap(null);
      myOverlayLocationRef.current = null;
      mapObjRef.current = null;
      clustererRef.current = null;
      kakaoRef.current = null;
    };
  }, [appKey, lat, lng, level, loadAttempt]);

  useEffect(() => {
    const kakao = kakaoRef.current;
    const clusterer = clustererRef.current;
    if (!mapReady || !kakao || !clusterer || !places?.length) return;

    const markerImage = new kakao.maps.MarkerImage(
      ICONS.greenPin,
      new kakao.maps.Size(35, 55),
      { offset: new kakao.maps.Point(12, 24) },
    );

    const markers = places.flatMap((place) => {
      if (place.latitude == null || place.longitude == null) return [];

      const marker = new kakao.maps.Marker({
        position: new kakao.maps.LatLng(place.latitude, place.longitude),
        image: markerImage,
      });
      const openCard = () => setSelectedPlace(place);
      kakao.maps.event.addListener(marker, 'click', openCard);
      return [{ marker, openCard }];
    });
    clusterer.addMarkers(markers.map(({ marker }) => marker));

    return () => {
      markers.forEach(({ marker, openCard }) =>
        kakao.maps.event.removeListener(marker, 'click', openCard),
      );
      clusterer.clear();
    };
  }, [places, mapReady]);

  const goToList = () => navigate(listPath);
  const retryMap = () => {
    setMapError(false);
    setLoadAttempt((attempt) => attempt + 1);
  };

  if (!appKey || mapError) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center">
        <RequestError onRetry={appKey ? retryMap : undefined}>
          {appKey
            ? '지도를 불러오지 못했어요.'
            : '현재 지도를 사용할 수 없어요.'}
        </RequestError>
        <MapNavigateButton onClick={goToList} />
      </div>
    );
  }

  return (
    <div className="relative h-[calc(100dvh-5rem)] min-h-70">
      <div ref={mapRef} className="h-full w-full" />
      {!mapReady && (
        <div
          role="status"
          className="absolute inset-0 z-40 flex items-center justify-center bg-white/60"
        >
          지도를 불러오는 중...
        </div>
      )}
      {mapReady && (
        <MapCategorySelector
          selectedCategory={selectedCategory}
          onSelect={(category) => {
            setSelectedPlace(null);
            setSelectedCategory(category);
          }}
        />
      )}
      {mapReady && placesError && (
        <div className="absolute inset-x-0 top-20 z-40 mx-auto w-fit rounded-xl bg-white shadow">
          <RequestError onRetry={() => refetch()}>
            제휴 장소를 불러오지 못했어요.
          </RequestError>
        </div>
      )}
      {selectedPlace && (
        <PartnershipPlaceCard isSheetOpen place={selectedPlace} />
      )}
      <div
        className={`fixed left-1/2 z-50 -translate-x-1/2 ${selectedPlace ? '' : 'bottom-fab'}`}
        style={selectedPlace ? { bottom: 180 } : undefined}
      >
        <MapNavigateButton onClick={goToList} />
      </div>
      <div
        className={`fixed left-4 z-50 ${selectedPlace ? '' : 'bottom-fab'}`}
        style={selectedPlace ? { bottom: 180 } : undefined}
      >
        <button
          onClick={moveToMyLocation}
          disabled={!mapReady || isLocating}
          className="cursor-pointer rounded-full bg-white p-3 text-sm font-semibold shadow-md active:scale-95 disabled:opacity-60"
        >
          <img src={ICONS.locaion} alt="내 위치" />
        </button>
      </div>
    </div>
  );
}
