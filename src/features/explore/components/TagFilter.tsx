import { useState, useRef } from 'react';
import TagButton from '../../../components/share/TagButton';
import RequestError from '../../../components/share/RequestError';
import { usePlaceFilters } from '../hooks/usePlaceFilters';
import { useCategoryLists, useCategoryTagLists } from '../hooks/queries';

const TagFilter = () => {
  const { filters, toggleTag } = usePlaceFilters();
  const [isBottom, setIsBottom] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data: categories } = useCategoryLists();
  const categoryId = categories?.find(
    (category) => category.categoryName === filters.category,
  )?.categoryId;
  const {
    data: tags = [],
    isLoading,
    isError,
    refetch,
  } = useCategoryTagLists(
    categoryId,
    filters.category === '전체' || Boolean(categories),
  );

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;

    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 5;
    setIsBottom(atBottom);
  };

  if (isLoading) {
    return (
      <p role="status" className="text-center">
        태그를 불러오는 중...
      </p>
    );
  }

  if (isError) {
    return (
      <RequestError onRetry={() => refetch()}>
        태그를 불러오지 못했어요.
      </RequestError>
    );
  }

  if (tags.length === 0) return null;

  return (
    <div className="relative m-auto w-[85%] rounded-md">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="m-auto flex max-h-[10rem] flex-wrap justify-center gap-1.5 overflow-y-scroll"
      >
        {tags.map((tag) => (
          <TagButton
            key={tag.tagId}
            size="large"
            pressed={filters.tags.includes(tag.tagName)}
            onClick={() => toggleTag(tag.tagName)}
            className={`transition-property cursor-pointer duration-200 ${filters.tags.includes(tag.tagName) ? 'opacity-100' : 'opacity-50'} `}
          >
            {tag.tagName}
          </TagButton>
        ))}
        <div
          className={`pointer-events-none absolute bottom-0 left-0 h-10 w-full bg-gradient-to-t from-white to-transparent transition-opacity duration-300 ${
            isBottom ? 'opacity-0' : 'opacity-100'
          }`}
        />
      </div>
    </div>
  );
};

export default TagFilter;
