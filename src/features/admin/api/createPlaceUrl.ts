import { api } from '../../../api/api';
import type { PlaceUrlResponse, PlaceUrlResponseProps } from '../model/types';

interface CreatePlaceUrlProps {
  id: string;
  name: string;
}

export const CreatePlaceUrl = async ({
  id,
  name,
}: CreatePlaceUrlProps): Promise<PlaceUrlResponseProps> => {
  const response = await api.post<PlaceUrlResponse>(`/api/places/urls`, {
    kakaoId: id,
    name: name,
  });
  return response.data.data;
};
