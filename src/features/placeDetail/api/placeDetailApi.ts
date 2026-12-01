import { api } from '../../../api/api';
import type { PlaceDetailResponse } from '../model/types';

export const getPlaceDetails = async (
  placeId: string,
  signal?: AbortSignal,
) => {
  const response = await api.get<PlaceDetailResponse>(
    `/api/places/${encodeURIComponent(placeId)}`,
    { signal },
  );
  return response.data.data;
};
