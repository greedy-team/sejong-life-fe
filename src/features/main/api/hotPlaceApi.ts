import type { HotPlaceApiResponse } from '../model/types';
import { api } from '../../../api/api';

export const fetchHotPlaces = async (): Promise<HotPlaceApiResponse> => {
  try {
    const response = await api.get<HotPlaceApiResponse>('/api/places/hot');
    return response.data;
  } catch (error) {
    console.error('인기 장소 조회 실패:', error);
    throw error;
  }
};
