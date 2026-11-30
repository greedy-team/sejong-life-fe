import { Link, useParams } from 'react-router-dom';

const MoreReviewButton = ({ remainingCount }: { remainingCount: number }) => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="flex justify-center">
      <Link
        to={`/detail/${id}/reviews`}
        className="mb-10 cursor-pointer rounded-xl border border-[#8BE34A] bg-[#77db30] px-6 py-3 font-semibold text-white hover:bg-[#8BE34A]"
      >
        더 많은 리뷰 보러가기 (+{remainingCount})
      </Link>
    </div>
  );
};

export default MoreReviewButton;
