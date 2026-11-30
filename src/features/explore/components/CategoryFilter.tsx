import type { CategoryProps } from '../../../types/type';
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
    <div>
      <div className="mx-auto flex grid w-[90%] grid-cols-3 justify-center gap-x-4 gap-y-2 sm:w-[70%] md:w-[50%] lg:w-[80%] lg:grid-cols-6">
        {categories?.map((category) => (
          <button
            key={category.categoryId}
            className={`lg:text-m relative z-10 flex h-[46px] w-[100px] shrink-0 cursor-pointer items-center justify-center rounded-xl text-sm font-semibold transition-colors duration-100 hover:scale-105 lg:w-[120px] ${isSelected(category) ? 'bg-gray-200' : 'bg-gray-100'} `}
            type="button"
            aria-pressed={isSelected(category)}
            onClick={() => setCategory(category.categoryName)}
          >
            <div className="flex shrink-0 items-center gap-1">
              {getEmoji(category.categoryName)}
              <span className="shrink-0">{category.categoryName}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default CategoryFilter;
