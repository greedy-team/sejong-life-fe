import { api } from '../../../api/api';
import type {
  PlaceLookUpItemResponse,
  PlaceLookUpItemResponseProps,
} from '../model/types';

export const getPlaceLookup = async (
  placeName: string,
): Promise<PlaceLookUpItemResponseProps[]> => {
  const response = await api.get<PlaceLookUpItemResponse>(
    `/api/places/search`,
    {
      params: { query: placeName },
    },
  );
  return response.data.data;
};
