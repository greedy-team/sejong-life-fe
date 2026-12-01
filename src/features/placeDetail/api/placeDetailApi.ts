import { api } from '../../../api/api';
import type { DetailPlace } from '../../../types/type';

export const getPlaceDetails = async (
  placeId: string,
  signal?: AbortSignal,
) => {
  const response = await api.get<DetailPlace>(
    `/api/places/${encodeURIComponent(placeId)}`,
    { signal },
  );
  return response.data.data;
};
