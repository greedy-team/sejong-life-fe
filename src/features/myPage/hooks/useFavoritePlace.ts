import {
  useIsMutating,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useAuth } from '../../../hooks/useAuth';
import { getSession } from '../../../lib/auth/session';
import { queryKeys } from '../../../lib/query/queryKeys';
import { addFavoritePlace } from '../../explore/api/addFavoritePlace';
import { deleteFavoritePlace } from '../../explore/api/deleteFavoritePlace';
import {
  myPlacesQueryOptions,
  useMyPlacesQuery,
} from '../queries/useMyPlacesQuery';

export function useFavoritePlace(placeId: number) {
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const cacheId = session?.cacheId;
  const { data: favorites } = useMyPlacesQuery();
  const favoritesQuery = myPlacesQueryOptions(cacheId);
  const queryFilter = { queryKey: favoritesQuery.queryKey, exact: true };
  const mutationFilter = {
    mutationKey: [...favoritesQuery.queryKey, 'toggle', placeId],
    exact: true,
  };
  const isPending = useIsMutating(mutationFilter) > 0;

  const { mutate } = useMutation({
    mutationKey: mutationFilter.mutationKey,
    mutationFn: async () => {
      const state = queryClient.getQueryState(favoritesQuery.queryKey);
      const currentFavorites =
        state?.status === 'success' && state.data
          ? state.data
          : await queryClient.fetchQuery({ ...favoritesQuery, staleTime: 0 });
      if (getSession()?.cacheId !== cacheId) {
        throw new Error('로그인 세션이 변경되었습니다.');
      }

      const wasFavorite = currentFavorites.some(
        (place) => place.placeId === placeId,
      );
      if (wasFavorite) await deleteFavoritePlace(placeId);
      else await addFavoritePlace(placeId);
      return wasFavorite;
    },
    onSuccess: async (wasFavorite) => {
      if (getSession()?.cacheId !== cacheId) return;

      // A list request that started before this change may miss the updated place.
      if (queryClient.isFetching(queryFilter)) {
        await queryClient.refetchQueries(queryFilter, { cancelRefetch: false });
      }
      if (getSession()?.cacheId !== cacheId) return;

      await Promise.all([
        queryClient.invalidateQueries(
          { ...queryFilter, refetchType: 'all' },
          { cancelRefetch: false },
        ),
        queryClient.invalidateQueries({
          queryKey: queryKeys.session.profile(cacheId),
        }),
      ]);
      if (getSession()?.cacheId !== cacheId) return;

      toast.success(
        wasFavorite ? '장소 저장을 취소했어요.' : '장소를 저장했어요.',
      );
    },
    onError: () => {
      if (getSession()?.cacheId === cacheId) {
        toast.error('장소 저장 상태를 변경하지 못했어요.');
      }
    },
  });

  const toggleFavorite = () => {
    if (
      cacheId === undefined ||
      getSession()?.cacheId !== cacheId ||
      queryClient.isMutating(mutationFilter)
    ) {
      return;
    }
    mutate();
  };

  return {
    isFavorite: favorites?.some((place) => place.placeId === placeId) ?? false,
    isPending,
    toggleFavorite,
  };
}
