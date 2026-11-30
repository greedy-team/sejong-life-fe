import { useEffect } from 'react';
import { toast } from 'react-toastify';
import PlaceItemCard from '../../../components/place-item-card/PlaceItemCard';
import PlacePagination from '../../../components/share/PlacePagination';
import RequestError from '../../../components/share/RequestError';
import TagButton from '../../../components/share/TagButton';
import { useFavorites } from '../../myPage/hooks/useFavorites';
import { useFilteredPlaces } from '../hooks/queries';
import { usePlaceFilters } from '../hooks/usePlaceFilters';
import { useUserLocation } from '../hooks/useUserLocation';
import { DEFAULT_PLACE_SORT, PLACE_SORT_TYPES } from '../constants/sortOptions';
import type { PlaceSortType } from '../../../types/type';
import SortSelector from './SortSelector';
import PartnershipFilter from './PartnershipFilter';

const ExploreItem = () => {
  const { filters, togglePartnership, toggleTag, setSort, setPage } =
    usePlaceFilters();
  const { coords, status: locationStatus, requestLocation } = useUserLocation();
  const isDistanceSort = filters.sortType === PLACE_SORT_TYPES.DISTANCE;
  const { data, isLoading, isError, refetch } = useFilteredPlaces({
    ...filters,
    coords,
  });
  const isPlacesLoading =
    isLoading || (isDistanceSort && !coords && locationStatus !== 'error');

  useEffect(() => {
    if (isDistanceSort && locationStatus === 'idle') requestLocation();
  }, [isDistanceSort, locationStatus, requestLocation]);

  useEffect(() => {
    if (!isDistanceSort || locationStatus !== 'error') return;
    toast.error('위치 정보를 가져올 수 없어 기본 정렬로 변경했어요.', {
      toastId: 'place-sort-location',
    });
    setSort(DEFAULT_PLACE_SORT, true);
  }, [isDistanceSort, locationStatus, setSort]);

  const handleSortChange = (sortType: PlaceSortType) => {
    if (
      sortType === PLACE_SORT_TYPES.DISTANCE &&
      !coords &&
      locationStatus !== 'loading'
    ) {
      requestLocation();
    }
    setSort(sortType);
  };
  const { isFavorite, handleToggleFavorite } = useFavorites();
  const places = data?.places ?? [];

  return (
    <div className="flex w-full flex-col gap-4 py-15">
      <div className="flex items-center gap-0.5">
        <PartnershipFilter
          selected={filters.isPartnershipOnly}
          onToggle={togglePartnership}
        />
        <div className="flex min-w-0 flex-1 flex-nowrap gap-2 overflow-x-auto px-2 whitespace-nowrap">
          {filters.tags.map((tag) => (
            <TagButton
              key={tag}
              size="middle"
              className="flex cursor-pointer items-center justify-center gap-3 px-1"
              onClick={() => toggleTag(tag)}
            >
              {tag}
              <span aria-hidden="true">X</span>
            </TagButton>
          ))}
        </div>
        <SortSelector
          value={filters.sortType}
          onChange={handleSortChange}
          isLocating={locationStatus === 'loading'}
        />
      </div>
      <div className="mb-10 flex w-full border border-gray-100" />
      {isPlacesLoading && (
        <p role="status" className="text-center">
          장소를 불러오는 중...
        </p>
      )}
      {isError && (
        <RequestError onRetry={() => refetch()}>
          장소 목록을 불러오지 못했어요.
        </RequestError>
      )}
      {data && places.length === 0 && (
        <p className="text-center">
          {filters.keyword
            ? `'${filters.keyword}'에 대한 검색 결과가 없습니다.`
            : '조건에 맞는 장소가 없습니다.'}
        </p>
      )}
      {data && (
        <>
          <div className="mx-auto flex max-w-6xl">
            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {places.map((place) => (
                <PlaceItemCard
                  key={place.placeId}
                  placeInfo={place}
                  className="w-full"
                  isFavorite={isFavorite(place.placeId)}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          </div>
          <PlacePagination
            pageInfo={data.page}
            currentPage={filters.page}
            onChange={setPage}
          />
        </>
      )}
    </div>
  );
};

export default ExploreItem;
