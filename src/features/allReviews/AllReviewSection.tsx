import { useParams } from 'react-router-dom';
import Spinner from '../../components/share/Spinner';
import { usePlaceDetail } from '../placeDetail/hooks';
import PhotoStrip from '../placeDetail/PhotoStrip';
import PlaceDetailsError from '../placeDetail/PlaceDetailsError';
import PlaceReviews from '../placeDetail/PlaceReviews';

const AllReviewSection = () => {
  const { id = '' } = useParams<{ id: string }>();
  const place = usePlaceDetail(id);

  if (place.isLoading) return <Spinner />;
  if (!place.data)
    return (
      <PlaceDetailsError error={place.error} onRetry={() => place.refetch()} />
    );

  return (
    <div className="mx-auto mt-12 flex w-[75%] max-w-screen-lg flex-col items-center gap-10 overflow-y-auto">
      <PhotoStrip images={place.data.images.map((image) => image.url)} />
      <PlaceReviews placeId={id} />
    </div>
  );
};

export default AllReviewSection;
