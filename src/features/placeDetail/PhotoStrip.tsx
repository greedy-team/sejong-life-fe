import { useState, useEffect, useRef } from 'react';
import LightboxViewer from './LightboxViewer';
import PhotoGrid from './PhotoGrid';
import PhotoThumbnail from './PhotoThumbnail';

interface PhotoStripProps {
  images: string[];
}

type PhotoView = 'strip' | 'grid' | 'photo' | 'photo-from-grid';

const PhotoStrip = ({ images }: PhotoStripProps) => {
  const [view, setView] = useState<PhotoView>('strip');
  const [index, setIndex] = useState(0);
  const [gridPhotoIndex, setGridPhotoIndex] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const firstPhoto = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640); //sm기준
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const maxCount = isMobile ? 2 : 3;
  const hasMoreImages = images.length > maxCount;

  const handleImageError = (event: React.SyntheticEvent<HTMLImageElement>) => {
    event.currentTarget.alt = '사진을 불러오는 데 실패했습니다.';
  };

  return (
    <>
      <div className="relative mx-auto mt-2 flex h-[15rem] min-h-[120px] w-[90%] overflow-hidden rounded-2xl bg-[#d9d9d9]">
        {Array.from({ length: maxCount }).map((_, i) =>
          images[i] ? (
            <div
              key={i}
              className="h-full overflow-hidden"
              style={{ flex: `0 0 calc(${100 / maxCount}%)` }}
            >
              <PhotoThumbnail
                ref={i === 0 ? firstPhoto : undefined}
                src={images[i]}
                label={`장소 사진 ${i + 1}`}
                className="h-full w-full"
                imageClassName="transition-transform duration-300 ease-in-out hover:scale-105"
                onClick={() => {
                  setIndex(i);
                  setView('photo');
                }}
                onError={handleImageError}
              />
            </div>
          ) : (
            <div
              key={i}
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#f0f0f0',
              }}
            >
              <div className="flex items-center gap-2">
                <img
                  src="/asset/place-detail-page/camera.svg"
                  alt="camera"
                  className="text-[#77db30]"
                />
                <span className="text-[#354052]">사진이 없습니다</span>
              </div>
            </div>
          ),
        )}
        {hasMoreImages && (
          <button
            type="button"
            aria-label="전체 사진 보기"
            className="absolute top-4 right-4 z-20 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/50 bg-white/90 text-3xl font-bold shadow-sm focus-visible:outline-2 focus-visible:outline-green-700"
            onClick={(event) => {
              event.currentTarget.focus();
              setGridPhotoIndex(null);
              setView('grid');
            }}
          >
            <img src="/asset/place-detail-page/plus.svg" alt="" />
          </button>
        )}
      </div>

      <PhotoGrid
        images={images}
        isOpen={view === 'grid'}
        initialIndex={gridPhotoIndex}
        onClose={() => {
          setView('strip');
          if (!hasMoreImages) firstPhoto.current?.focus();
        }}
        onImageClick={(i) => {
          setGridPhotoIndex(i);
          setIndex(i);
          setView('photo-from-grid');
        }}
      />

      <LightboxViewer
        isLightboxOpen={view === 'photo' || view === 'photo-from-grid'}
        index={index}
        images={images}
        onClose={() => setView(view === 'photo-from-grid' ? 'grid' : 'strip')}
        setIndex={setIndex}
      />
    </>
  );
};

export default PhotoStrip;
