import { useParams } from 'react-router-dom';
import Spinner from '../../components/share/Spinner';
import { usePlaceDetail } from './hooks';
import PhotoStrip from './PhotoStrip';
import PlaceDetailsError from './PlaceDetailsError';
import PlaceInfo from './PlaceInfo';
import PlaceReviews from './PlaceReviews';
import ReviewWriteButton from './ReviewWriteButton';

const PlaceDetailContainer = () => {
  const { id = '' } = useParams<{ id: string }>();
  const place = usePlaceDetail(id);

  if (place.isLoading) return <Spinner />;
  if (!place.data)
    return (
      <PlaceDetailsError error={place.error} onRetry={() => place.refetch()} />
    );

  return (
    <div className="mx-auto mt-6 flex w-full max-w-screen-lg flex-col items-center gap-10 overflow-y-auto lg:mt-10">
      <PhotoStrip images={place.data.images.map((image) => image.url)} />
      <PlaceInfo place={place.data} />
      <div className="flex w-full border border-gray-100" />
      <ReviewWriteButton placeName={place.data.name} placeId={id} />
      <div className="flex w-full border border-gray-100" />
      <PlaceReviews placeId={id} limit={5} />
    </div>
  );
};

export default PlaceDetailContainer;
