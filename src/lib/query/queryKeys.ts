export const queryKeys = {
  places: {
    all: ['places'] as const,
    lists: () => [...queryKeys.places.all, 'list'] as const,
    list: (filters: object) => [...queryKeys.places.lists(), filters] as const,
    details: () => [...queryKeys.places.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.places.details(), id] as const,
    hot: () => [...queryKeys.places.all, 'hot'] as const,
    partnershipMap: () =>
      [...queryKeys.places.all, 'map', 'partnership'] as const,
    partnershipMapByCategory: (category: string) =>
      [...queryKeys.places.all, 'map', 'partnership', category] as const,
  },
  reviews: {
    all: ['reviews'] as const,
    lists: () => [...queryKeys.reviews.all, 'list'] as const,
    list: (placeId: string) => [...queryKeys.reviews.lists(), placeId] as const,
    detail: (id: string) => [...queryKeys.reviews.all, id] as const,
    summary: (placeId: string) =>
      [...queryKeys.reviews.all, 'summary', placeId] as const,
  },
  session: {
    scope: (cacheId: number | undefined) => ['session', cacheId] as const,
    favorites: (cacheId: number | undefined) =>
      [...queryKeys.session.scope(cacheId), 'favorites'] as const,
    reviews: (cacheId: number | undefined) =>
      [...queryKeys.session.scope(cacheId), 'reviews'] as const,
    profile: (cacheId: number | undefined) =>
      [...queryKeys.session.scope(cacheId), 'profile'] as const,
    placeReviews: (cacheId: number, placeId: string) =>
      [...queryKeys.session.scope(cacheId), 'placeReviews', placeId] as const,
  },
  categories: {
    all: ['categories'] as const,
  },
  tags: {
    all: ['tags'] as const,
  },
  meeting: {
    all: ['meeting'] as const,
    profiles: () => [...queryKeys.meeting.all, 'profiles'] as const,
    openCount: () => [...queryKeys.meeting.all, 'openCount'] as const,
    profileCount: () => [...queryKeys.meeting.all, 'profileCount'] as const,
  },
} as const;
