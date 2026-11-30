import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import type { PlaceProps } from '../../types/type';
import { deletePlace } from '../../features/admin/api/deletePlace';
import { toast } from 'react-toastify';
import FavoriteButton from '../share/FavoriteButton';

interface PlaceItemCardProps {
  placeInfo: PlaceProps;
  className?: string;
  fluid?: boolean;
  showDeleteButton?: boolean;
  showFavoriteButton?: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: (placeId: number) => void;
}

const PlaceItemCard = ({
  placeInfo,
  className = '',
  fluid = false,
  showDeleteButton = false,
  showFavoriteButton = true,
  isFavorite = false,
  onToggleFavorite,
}: PlaceItemCardProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const placeNameRef = useRef<HTMLHeadingElement | null>(null);
  const [tagMaxCount, setTagMaxCount] = useState(3);

  useEffect(() => {
    if (placeNameRef.current) {
      const element = placeNameRef.current;
      const style = window.getComputedStyle(element);
      const nameLineHeight = parseFloat(style.lineHeight);
      const nameHeight = element.clientHeight;
      if (
        nameHeight <= 0 ||
        !Number.isFinite(nameLineHeight) ||
        nameLineHeight <= 0
      )
        return;

      const nameLineCount = Math.round(nameHeight / nameLineHeight);
      const tagCount = Math.max(1, 4 - nameLineCount);

      setTagMaxCount(tagCount);
    }
  }, [placeInfo.placeName]);

  const handleDeleteButtonClick = async (placeId: number) => {
    const ok = confirm('정말 삭제하시겠습니까?');
    if (!ok) return false;

    try {
      await deletePlace(placeId);

      toast.success('장소를 삭제했습니다.');
      navigate(0); //임시방편
    } catch (error) {
      console.log('삭제실패:', error);
      toast.error('장소 삭제에 실패했습니다.');
    }
  };

  return (
    <div
      className={`relative h-[190px] min-w-0 overflow-hidden rounded-xl border-2 border-transparent shadow-sm transition-colors hover:bg-[#fafafa] ${fluid ? 'w-full' : 'w-[80vw] sm:w-[330px]'} ${className}`}
    >
      <div className="relative flex h-full w-full">
        {placeInfo.mainImageUrl ? (
          <img
            src={placeInfo.mainImageUrl}
            alt="장소 대표 이미지"
            className="h-full w-[50%] object-cover"
          />
        ) : (
          <div className="flex w-[50%] bg-[#F0F0F0]">
            <div className="align-center flex w-full justify-center gap-2">
              <img
                src="/asset/place-detail-page/camera.svg"
                alt="camera"
                className="w-5"
              />
              <span className="flex items-center text-xs text-[#354052]">
                사진이 없습니다
              </span>
            </div>
          </div>
        )}
        {placeInfo.isPartnership && (
          <div className="absolute top-2 left-2 z-20 rounded-full bg-[#77db30] px-3 py-1 text-xs font-medium text-white shadow">
            제휴
          </div>
        )}
        <div className="flex w-[50%] min-w-0 flex-col">
          <div className="flex flex-col gap-2 p-2.5">
            <div>
              <h3
                ref={placeNameRef}
                className="line-clamp-2 text-lg font-medium break-words"
              >
                <Link
                  to={`/detail/${placeInfo.placeId}`}
                  state={{ from: location.pathname + location.search }}
                  className="after:absolute after:inset-0 after:z-20 after:rounded-lg after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-green-700 focus-visible:after:ring-inset"
                >
                  {placeInfo.placeName}
                </Link>
              </h3>
              <div className="text-xs text-gray-600">
                {placeInfo.categories.map((category) => (
                  <span key={category.categoryId} className="rounded-full">
                    {category.categoryName}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <div className="flex items-center gap-0.5">
                <img
                  src="/asset/place-item-card/eye.svg"
                  alt="viewCount"
                  className="h-4 w-4 text-[#77db30]"
                />
                <span className="text-sm text-gray-600">
                  {placeInfo.viewCount}
                </span>
              </div>
              <div className="flex items-center gap-0.5">
                <img
                  src="/asset/place-item-card/chat.svg"
                  alt="reviewCount"
                  className="h-4 w-4 text-[#77db30]"
                />
                <span className="text-sm text-gray-600">
                  {placeInfo.reviewCount}
                </span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1">
              {placeInfo.tags.slice(0, tagMaxCount).map((tag) => (
                <span
                  key={tag.tagId}
                  className="max-w-full truncate rounded-full bg-[#F3F4F5] px-2 py-1 text-[10px] font-semibold text-[#2C3037]"
                >
                  # {tag.tagName}
                </span>
              ))}
              {placeInfo.tags.length > tagMaxCount && (
                <span className="w-fit rounded-full bg-[#F3F4F5] px-3 py-1.5 text-[10px] font-semibold text-[#2C3037]">
                  +{placeInfo.tags.length - tagMaxCount}
                </span>
              )}
            </div>
          </div>
        </div>
        {showFavoriteButton && (
          <FavoriteButton
            isFavorite={isFavorite}
            onToggleFavorite={() => {
              onToggleFavorite?.(placeInfo.placeId);
            }}
            className="absolute right-0 bottom-2.5 z-30"
          />
        )}
        {showDeleteButton && (
          <button
            type="button"
            onClick={() => handleDeleteButtonClick(placeInfo.placeId)}
            className="absolute right-3 bottom-3 z-30"
          >
            <img
              src="/asset/place-item-card/trashcan.svg"
              alt="delete"
              className="h-5 w-5 text-[#77db30]"
            />
          </button>
        )}
      </div>
    </div>
  );
};

export default PlaceItemCard;
