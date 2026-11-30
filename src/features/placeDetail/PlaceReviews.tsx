import RequestError from '../../components/share/RequestError';
import { usePlaceReview, useReviewStats } from './hooks';
import MoreReviewButton from './MoreReviewButton';
import ReviewCard from './place-review-card/ReviewCard';
import ReviewStatsSection from './ReviewStatsSection';

interface PlaceReviewsProps {
  placeId: string;
  limit?: number;
}

export default function PlaceReviews({ placeId, limit }: PlaceReviewsProps) {
  const stats = useReviewStats(placeId);
  const { query: reviews, handleDeleteReview } = usePlaceReview(placeId);
  const reviewCount = Math.max(
    stats.data?.reviewCount ?? 0,
    reviews.data?.length ?? 0,
  );

  return (
    <>
      {stats.isLoading && <p role="status">리뷰 요약을 불러오는 중...</p>}
      {stats.isError && (
        <RequestError onRetry={() => stats.refetch()}>
          리뷰 요약을 불러오지 못했어요.
        </RequestError>
      )}
      {stats.data && <ReviewStatsSection stats={stats.data} />}

      <div className="flex w-full flex-col sm:w-[90%]">
        {reviews.isLoading && (
          <p role="status" className="text-center">
            리뷰를 불러오는 중...
          </p>
        )}
        {reviews.isError && (
          <RequestError onRetry={() => reviews.refetch()}>
            리뷰를 불러오지 못했어요.
          </RequestError>
        )}
        {reviews.data?.length === 0 && (
          <p className="text-center">아직 등록된 리뷰가 없습니다.</p>
        )}
        {reviews.data?.slice(0, limit).map((review) => (
          <div key={review.reviewId}>
            <div className="flex w-full border border-gray-100" />
            <ReviewCard
              review={review}
              placeId={placeId}
              onDelete={handleDeleteReview}
            />
          </div>
        ))}
        {limit !== undefined && reviewCount > limit && (
          <MoreReviewButton remainingCount={reviewCount - limit} />
        )}
      </div>
    </>
  );
}
