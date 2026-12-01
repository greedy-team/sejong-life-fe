import type { PlaceProps } from '../../../types/type';
import { authApi } from '../../../api/api';

export const getMyPlaces = async (
  signal?: AbortSignal,
): Promise<PlaceProps[]> => {
  const res = await authApi.get('/api/places/favorites/me', { signal });
  return res.data.data;
};
