import PlaceItemCard from '../components/place-item-card/PlaceItemCard';
import HeaderWithBack from '../components/share/HeaderWithBack';
import RequestError from '../components/share/RequestError';
import { useFavorites } from '../features/myPage/hooks/useFavorites';
import { useMyPlacesQuery } from '../features/myPage/queries/useMyPlacesQuery';

function MyPlacesPage() {
  const {
    data: myPlaces = [],
    isLoading,
    isError,
    refetch,
  } = useMyPlacesQuery();
  const { isFavorite, handleToggleFavorite } = useFavorites();

  let content;
  if (isLoading) {
    content = (
      <p role="status" className="px-4 py-8 text-center text-gray-700">
        저장한 장소를 불러오는 중...
      </p>
    );
  } else if (myPlaces.length > 0) {
    content = (
      <div className="mx-auto mt-10 mb-20 grid w-[90%] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {myPlaces.map((place) => (
          <PlaceItemCard
            key={place.placeId}
            placeInfo={place}
            className="w-full"
            isFavorite={isFavorite(place.placeId)}
            onToggleFavorite={handleToggleFavorite}
          />
        ))}
      </div>
    );
  } else if (isError) {
    content = (
      <RequestError onRetry={() => refetch()}>
        저장한 장소를 불러오지 못했어요.
      </RequestError>
    );
  } else {
    content = (
      <p className="px-4 py-8 text-center text-gray-700">
        아직 저장한 장소가 없어요.
      </p>
    );
  }

  return (
    <>
      <HeaderWithBack title="내가 저장한 장소" fallbackPath={`/mypage`} />
      {content}
    </>
  );
}

export default MyPlacesPage;
