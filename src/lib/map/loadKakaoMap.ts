type Coordinates = {
  getLat(): number;
  getLng(): number;
};

interface MapInstance {
  setCenter: (location: Coordinates) => void;
  setLevel: (level: number) => void;
}

interface MapOverlay {
  setPosition: (location: Coordinates) => void;
  setMap: (map: MapInstance | null) => void;
}

interface MarkerOptions {
  position: Coordinates;
  image: object;
}

interface KakaoMaps {
  load: (callback: () => void) => void;
  LatLng: new (latitude: number, longitude: number) => Coordinates;
  Map: new (
    element: HTMLElement,
    options: { center: Coordinates; level: number },
  ) => MapInstance;
  MarkerClusterer: new (options: {
    map: MapInstance;
    averageCenter: boolean;
    minLevel: number;
    gridSize: number;
    styles: Record<string, string>[];
  }) => { clear: () => void; addMarkers: (markers: object[]) => void };
  Marker: new (options: MarkerOptions) => object;
  MarkerImage: new (
    url: string,
    size: object,
    options: { offset: object },
  ) => object;
  Size: new (width: number, height: number) => object;
  Point: new (x: number, y: number) => object;
  CustomOverlay: new (options: {
    position: Coordinates;
    content: string;
    yAnchor: number;
  }) => MapOverlay;
  event: {
    addListener: (target: object, event: 'click', handler: () => void) => void;
    removeListener: (
      target: object,
      event: 'click',
      handler: () => void,
    ) => void;
  };
}

type Kakao = { maps: KakaoMaps };

declare global {
  interface Window {
    kakao?: Kakao;
  }
}

let kakaoPromise: Promise<Kakao> | null = null;

export function loadKakaoMap(appKey: string): Promise<Kakao> {
  if (window.kakao?.maps?.MarkerClusterer) return Promise.resolve(window.kakao);
  if (kakaoPromise) return kakaoPromise;

  kakaoPromise = new Promise<Kakao>((resolve, reject) => {
    const script = document.createElement('script');
    const params = new URLSearchParams({
      appkey: appKey,
      autoload: 'false',
      libraries: 'clusterer',
    });
    script.dataset.kakaoMaps = 'true';
    script.async = true;
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?${params}`;

    const fail = (message: string) => {
      window.clearTimeout(timeout);
      script.remove();
      reject(new Error(message));
    };
    const timeout = window.setTimeout(
      () => fail('Kakao Maps SDK load timed out'),
      10_000,
    );
    script.onerror = () => fail('Kakao Maps SDK script failed to load');
    script.onload = () => {
      const kakao = window.kakao;
      if (!kakao?.maps?.load) {
        fail('Kakao Maps SDK is unavailable');
        return;
      }

      try {
        kakao.maps.load(() => {
          if (!kakao.maps.MarkerClusterer) {
            fail('Kakao Maps clusterer failed to load');
            return;
          }

          window.clearTimeout(timeout);
          resolve(kakao);
        });
      } catch {
        fail('Kakao Maps SDK initialization failed');
      }
    };
    document.head.appendChild(script);
  }).catch((error: unknown) => {
    kakaoPromise = null;
    throw error;
  });

  return kakaoPromise;
}
