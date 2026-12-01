import type { MyReview } from '../../features/myPage/model/types';
import { useState } from 'react';
import TagButton from '../share/TagButton';
import LightboxViewer from '../../features/placeDetail/LightboxViewer';
import PhotoThumbnail from '../../features/placeDetail/PhotoThumbnail';
import { formatDateDot } from '../../utils/format';
import Rating from '../share/Rating';
import useIsContentLong from '../../hooks/useIsContentLong';
import { useNavigate } from 'react-router-dom';

interface MyReviewCardProps {
  myReview: MyReview;
  onDelete: (reviewId: number) => void;
}

const MyReviewCard = ({ myReview, onDelete }: MyReviewCardProps) => {
  const haveImages = myReview.images && myReview.images.length > 0;
  const [index, setIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const { contentRef, isContentLong } = useIsContentLong({
    maxLines: 3,
    deps: [myReview.content],
  });
  const navigate = useNavigate();

  return (
    <>
      <article className="flex flex-col gap-3 px-5 py-5">
        <button
          className="inline-flex w-fit max-w-[240px] items-center overflow-hidden text-xs font-semibold whitespace-nowrap text-[#2F7D32] active:scale-95"
          onClick={() => navigate(`/detail/${myReview.place.placeId}`)}
        >
          📍 {myReview.place?.placeName} &gt;
        </button>
        <div className="flex justify-between">
          <div className="flex min-w-0 items-center gap-2">
            <div className="shrink-0 text-lg font-bold">
              {String(myReview.studentId).slice(0, 2)}학번
            </div>
          </div>
          <div className="text-small text-gray-500">
            {formatDateDot(myReview.createdAt)}
          </div>
        </div>
        <Rating rating={myReview.rating} />
        {haveImages && (
          <div className="flex gap-1 overflow-x-auto">
            {myReview.images.map((image, i) => (
              <PhotoThumbnail
                key={image.imageId}
                src={image.url}
                label={`리뷰 사진 ${i + 1}`}
                onClick={() => {
                  setIndex(i);
                  setIsLightboxOpen(true);
                }}
                className="h-24 w-24 shrink-0"
              />
            ))}
          </div>
        )}
        <div
          ref={contentRef}
          className={`whitespace-pre-wrap ${!isExpanded ? 'line-clamp-3' : ''}`}
        >
          {myReview.content}
        </div>

        {isContentLong && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="-mt-2 text-left text-sm font-semibold text-gray-500"
          >
            {isExpanded ? '간락히 보기' : '더보기...'}
          </button>
        )}
        <div className="flex gap-1 overflow-x-auto whitespace-nowrap">
          {myReview.tags.map((tag) => (
            <TagButton key={tag.tagId} size="small">
              {tag.tagName}
            </TagButton>
          ))}
        </div>
        <div className="flex justify-end">
          {myReview.isAuthor && (
            <button
              className="cursor-pointer rounded-full border border-gray-400 px-2 text-xs text-gray-500"
              onClick={() => onDelete(myReview.reviewId)}
            >
              삭제
            </button>
          )}
        </div>
      </article>

      <LightboxViewer
        isLightboxOpen={isLightboxOpen}
        index={index}
        images={myReview.images.map((img) => img.url)}
        onClose={() => setIsLightboxOpen(false)}
        setIndex={setIndex}
      />
    </>
  );
};

export default MyReviewCard;
