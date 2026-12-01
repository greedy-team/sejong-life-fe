export type Place = { name: string; id?: number };

export interface RouletteProps {
  items: Place[];
  isSpinning: boolean;
  onSpinningChange: (spinning: boolean) => void;
}

export interface CategorySelectorProps {
  restaurants: Place[];
  cafes: Place[];
  allPlaces: Place[];
  isLoading: boolean;
  error: string | null;
  onToggleItems: (items: Place[]) => void;
  selectedNames: ReadonlySet<string>;
}

export interface AllPlacesResponse {
  places: {
    placeId: number;
    placeName: string;
  }[];
}
