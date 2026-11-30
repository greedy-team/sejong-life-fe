import HeaderWithBack from '../components/share/HeaderWithBack';
import CreateReview from '../features/createReview/components/CreateReview';
import { useParams } from 'react-router-dom';
import { usePlaceDetail } from '../features/placeDetail/hooks';
import Spinner from '../components/share/Spinner';
import PlaceDetailsError from '../features/placeDetail/PlaceDetailsError';

const CreateReviewPage = () => {
  const { id } = useParams<{ id: string }>();
  const place = usePlaceDetail(id);

  return (
    <>
      <HeaderWithBack
        title={place.data?.name ?? '리뷰 작성'}
        fallbackPath={`/detail/${id}`}
      />
      {place.isLoading && <Spinner />}
      {place.isError && (
        <PlaceDetailsError
          error={place.error}
          onRetry={() => place.refetch()}
        />
      )}
      {place.data && <CreateReview />}
    </>
  );
};

export default CreateReviewPage;
