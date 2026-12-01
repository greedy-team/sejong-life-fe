import useMyReview from '../../features/myPage/hooks/useMyReviews';
import RequestError from '../share/RequestError';
import MyReviewCard from './myReviewCard';

const MyReviewList = () => {
  const { myReviews, isLoading, isError, refetch, handleDeleteMyReview } =
    useMyReview();

  if (isLoading) {
    return (
      <p role="status" className="px-4 py-8 text-center text-gray-700">
        내 리뷰를 불러오는 중...
      </p>
    );
  }

  if (myReviews.length === 0) {
    if (isError) {
      return (
        <RequestError onRetry={() => refetch()}>
          내 리뷰를 불러오지 못했어요.
        </RequestError>
      );
    }

    return (
      <p className="px-4 py-8 text-center text-gray-700">
        아직 작성한 리뷰가 없어요.
      </p>
    );
  }

  return (
    <div className="mx-auto flex w-[75%] max-w-screen-lg flex-col items-center gap-10 overflow-y-auto">
      <ol className="flex w-full flex-col">
        {myReviews.map((review, index) => (
          <li key={review.reviewId}>
            {index != 0 && (
              <div className="flex w-full border border-gray-100" />
            )}
            <MyReviewCard myReview={review} onDelete={handleDeleteMyReview} />
          </li>
        ))}
      </ol>
    </div>
  );
};

export default MyReviewList;
