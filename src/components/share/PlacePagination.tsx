import type { PageInfo } from '../../types/place';
import { getPageNumbers } from '../../utils/pagination';

interface PlacePaginationProps {
  pageInfo: PageInfo;
  currentPage: number;
  onChange: (page: number) => void;
}

export default function PlacePagination({
  pageInfo,
  currentPage,
  onChange,
}: PlacePaginationProps) {
  if (pageInfo.totalPages <= 1 && currentPage === 0) return null;

  const totalPages = Math.max(pageInfo.totalPages, 1);
  const lastPage = totalPages - 1;
  const pages = getPageNumbers(Math.min(currentPage, lastPage), totalPages);
  const arrowClass =
    'flex h-9 w-9 items-center justify-center rounded text-lg text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent';

  return (
    <nav
      aria-label="장소 목록 페이지"
      className="mt-8 flex flex-wrap items-center justify-center gap-1"
    >
      <button
        type="button"
        aria-label="이전 페이지"
        className={arrowClass}
        disabled={currentPage === 0}
        onClick={() => onChange(Math.min(currentPage - 1, lastPage))}
      >
        &lsaquo;
      </button>
      {pages.map((page, index) =>
        page === 'ellipsis' ? (
          <span
            key={`ellipsis-${index}`}
            className="flex h-9 w-9 items-center justify-center text-sm text-gray-400"
            aria-hidden="true"
          >
            &middot;&middot;&middot;
          </span>
        ) : (
          <button
            key={page}
            type="button"
            aria-current={currentPage === page ? 'page' : undefined}
            className={`flex h-9 w-9 items-center justify-center rounded text-sm font-semibold ${
              currentPage === page
                ? 'bg-[#8BE34A] text-[#354052]'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
            onClick={() => onChange(page)}
          >
            {page + 1}
          </button>
        ),
      )}
      <button
        type="button"
        aria-label="다음 페이지"
        className={arrowClass}
        disabled={!pageInfo.hasNext || currentPage >= lastPage}
        onClick={() => onChange(currentPage + 1)}
      >
        &rsaquo;
      </button>
    </nav>
  );
}
