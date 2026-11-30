import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

const SearchBar = () => {
  const [searchParams] = useSearchParams();
  const urlKeyword = searchParams.get('keyword') ?? '';
  const [keyword, setKeyword] = useState(urlKeyword);
  const navigate = useNavigate();

  useEffect(() => setKeyword(urlKeyword), [urlKeyword]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmed = keyword.trim();
    const params = new URLSearchParams({ category: '전체' });
    if (trimmed) params.set('keyword', trimmed);

    setKeyword(trimmed);
    navigate({ pathname: '/explore', search: params.toString() });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-10 flex w-[80%] rounded-2xl border border-[#8BE34A] lg:w-[60%]"
    >
      <input
        aria-label="장소 검색"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        className="min-w-0 flex-1 rounded-l-2xl px-5 py-4 text-sm outline-none lg:text-base"
        placeholder="궁금한 장소를 검색해보세요 !"
      />
      <button
        type="submit"
        aria-label="검색"
        className="flex flex-shrink-0 items-center justify-center rounded-r-2xl bg-[#8BE34A] px-4.5 lg:px-7"
      >
        <img src="/asset/searchbar/search.svg" alt="" />
      </button>
    </form>
  );
};

export default SearchBar;
