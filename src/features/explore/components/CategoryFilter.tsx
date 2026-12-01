import type { CategoryProps } from '../../../types/place';
import RequestError from '../../../components/share/RequestError';
import { usePlaceFilters } from '../hooks/usePlaceFilters';
import { useCategoryLists } from '../hooks/queries';

const CategoryFilter = () => {
  const { filters, setCategory } = usePlaceFilters();
  const { data: categories, isLoading, isError, refetch } = useCategoryLists();
  const isSelected = (category: CategoryProps) =>
    filters.category === category.categoryName;

  const getEmoji = (name: string) => {
    switch (name) {
      case '전체':
        return <img src="/asset/pageRouterButton/allItemIcon.svg" alt="" />;
      case '생활/문화':
        return <img src="/asset/pageRouterButton/lifeIcon.svg" alt="" />;
      case '쇼핑':
        return <img src="/asset/pageRouterButton/shoppingIcon.svg" alt="" />;
      case '식당':
        return <img src="/asset/pageRouterButton/restaurantIcon.svg" alt="" />;
      case '여가':
        return <img src="/asset/pageRouterButton/leisureIcon.svg" alt="" />;
      case '카페':
        return <img src="/asset/pageRouterButton/cafeIcon.svg" alt="" />;
      default:
        return '';
    }
  };

  if (isLoading) {
    return (
      <p role="status" className="text-center">
        카테고리를 불러오는 중...
      </p>
    );
  }

  if (isError && !categories) {
    return (
      <RequestError onRetry={() => refetch()}>
        카테고리를 불러오지 못했어요.
      </RequestError>
    );
  }

  return (
    <div
      role="group"
      aria-label="장소 카테고리"
      className="mx-auto grid w-full max-w-3xl grid-cols-3 gap-2 md:grid-cols-6"
    >
      {categories?.map((category) => (
        <button
          key={category.categoryId}
          className={`flex min-h-11 min-w-0 cursor-pointer items-center justify-center gap-1 rounded-xl px-1 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 [&>img]:size-5 [&>img]:shrink-0 ${isSelected(category) ? 'bg-gray-200' : 'bg-gray-100'}`}
          type="button"
          aria-pressed={isSelected(category)}
          onClick={() => setCategory(category.categoryName)}
        >
          {getEmoji(category.categoryName)}
          <span className="min-w-0 break-words">{category.categoryName}</span>
        </button>
      ))}
    </div>
  );
};

export default CategoryFilter;
