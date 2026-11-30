import { authApi } from '../../../api/api';
import type { UserProfileResponse } from '../../../types/type';

export const getMyProfile = async (signal?: AbortSignal) => {
  const response = await authApi.get<UserProfileResponse>('/api/users', {
    signal,
  });
  return response.data.data;
};
