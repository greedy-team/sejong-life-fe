import { fetchFilteredPlaces } from '../features/explore/apis/placeApi';

type SearchParams = {
  keyword: string;
  category?: string;
};

export const fetchSearchResult = async ({
  keyword,
  category = '전체',
}: SearchParams) => {
  try {
    const response = await fetchFilteredPlaces({ keyword, category, size: 20 });
    return response.data.places;
  } catch (error) {
    console.error('검색 실패', error);
    return [];
  }
};
