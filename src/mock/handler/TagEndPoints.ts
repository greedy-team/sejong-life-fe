import { http, HttpResponse } from 'msw';

export const getTags = http.get('*/api/tags', ({ request }) => {
  const categoryId = new URL(request.url).searchParams.get('categoryId');
  const categoryTags = {
    '1': [
      { tagId: 1, tagName: '가성비' },
      { tagId: 2, tagName: '분위기 좋은' },
    ],
    '2': [
      { tagId: 1, tagName: '가성비' },
      { tagId: 3, tagName: '조용한' },
    ],
  };
  const tags = [
    { tagId: 1, tagName: '가성비' },
    { tagId: 2, tagName: '분위기 좋은' },
    { tagId: 3, tagName: '조용한' },
  ];
  return HttpResponse.json(
    {
      message: '전체 태그 목록 조회 성공',
      data:
        categoryId === '1' || categoryId === '2'
          ? categoryTags[categoryId]
          : tags,
    },
    { status: 200 },
  );
});
