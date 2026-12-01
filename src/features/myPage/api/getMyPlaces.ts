import type { PlaceProps } from '../../../types/place';
import { authApi } from '../../../api/api';

export const getMyPlaces = async (
  signal?: AbortSignal,
): Promise<PlaceProps[]> => {
  const res = await authApi.get<{ data: PlaceProps[] }>(
    '/api/places/favorites/me',
    { signal },
  );
  return res.data.data;
};
