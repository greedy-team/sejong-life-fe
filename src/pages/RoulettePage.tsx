import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { api } from './../api/api';
import Roulette from './../components/roulette/Roulette';
import CategorySelector from './../components/roulette/CategorySelector';
import DirectInput from './../components/roulette/DirectInput';
import type {
  Place,
  AllPlacesResponse,
} from './../components/roulette/model/types';

function toRoulettePlaces(data: AllPlacesResponse): Place[] {
  if (!Array.isArray(data?.places)) return [];

  const places = new Map<string, Place>();
  for (const { placeName, placeId } of data.places) {
    if (!places.has(placeName)) {
      places.set(placeName, { name: placeName, id: placeId });
    }
  }

  return [...places.values()].sort((a, b) => a.name.localeCompare(b.name));
}

const RoulettePage = () => {
  const [rouletteItems, setRouletteItems] = useState<Place[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const selectedNames = new Set(rouletteItems.map((item) => item.name));
  const manualItems = rouletteItems.filter((item) => item.id === undefined);

  const [restaurants, setRestaurants] = useState<Place[]>([]);
  const [cafes, setCafes] = useState<Place[]>([]);
  const [allPlaces, setAllPlaces] = useState<Place[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPlaces = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [restaurantRes, cafeRes, allPlacesRes] = await Promise.all([
          api.get<AllPlacesResponse>('/api/roulette/places/식당'),
          api.get<AllPlacesResponse>('/api/roulette/places/카페'),
          api.get<AllPlacesResponse>('/api/roulette/places/전체'),
        ]);

        setRestaurants(toRoulettePlaces(restaurantRes.data));
        setCafes(toRoulettePlaces(cafeRes.data));
        setAllPlaces(toRoulettePlaces(allPlacesRes.data));
      } catch (err) {
        setError('장소 목록을 불러올 수 없습니다. 잠시 후 다시 시도해주세요.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPlaces();
  }, []);

  const handleAddManualItem = (name: string) => {
    const trimmedName = name.trim();
    if (trimmedName === '') return;

    if (selectedNames.has(trimmedName)) {
      toast.error('동일한 장소명은 입력할 수 없습니다.');
      return;
    }

    setRouletteItems((current) =>
      current.some((item) => item.name === trimmedName)
        ? current
        : [...current, { name: trimmedName }],
    );
  };

  const handleRemoveItem = (itemToRemove: Place) => {
    setRouletteItems((current) =>
      current.filter((item) => item.name !== itemToRemove.name),
    );
  };

  const handleToggleItems = (items: Place[]) => {
    setRouletteItems((current) => {
      const selected = new Map(current.map((item) => [item.name, item]));

      if (items.every((item) => selected.has(item.name))) {
        for (const item of items) selected.delete(item.name);
      } else {
        for (const item of items) {
          if (!selected.has(item.name)) selected.set(item.name, item);
        }
      }

      return [...selected.values()];
    });
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-start bg-gray-50 p-4 font-sans sm:p-6 lg:p-8">
      <div className="mb-8 text-center">
        <h1 className="mb-2 text-4xl font-extrabold text-gray-800 sm:text-5xl">
          오늘 어디 가지?
        </h1>
        <p className="text-lg text-gray-500">
          룰렛을 돌려 오늘의 목적지를 정하세요!
        </p>
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-8 lg:flex-row lg:items-start lg:justify-center">
        <div className="w-full lg:w-7/12">
          <Roulette
            items={rouletteItems}
            isSpinning={isSpinning}
            onSpinningChange={setIsSpinning}
          />
        </div>
        <fieldset
          aria-label="룰렛 후보 편집"
          className="flex w-full min-w-0 flex-col gap-8 lg:w-5/12"
          disabled={isSpinning}
        >
          <CategorySelector
            restaurants={restaurants}
            cafes={cafes}
            allPlaces={allPlaces}
            isLoading={isLoading}
            error={error}
            onToggleItems={handleToggleItems}
            selectedNames={selectedNames}
          />
          <DirectInput
            onAddItem={handleAddManualItem}
            onRemoveItem={handleRemoveItem}
            manualItems={manualItems}
          />
        </fieldset>
      </div>
    </div>
  );
};

export default RoulettePage;
