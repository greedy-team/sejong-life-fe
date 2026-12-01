import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import type {
  DetailPlaceProps,
  ReviewStats,
} from '../src/features/placeDetail/model/types';
import type { PlaceProps } from '../src/types/place';

const category = '식당';
const photos = [
  '/asset/place-item-card/cafe-example.jpg',
  '/asset/place-item-card/restaurant-example2.jpg',
  '/asset/place-item-card/cafe-example.jpg?photo=3',
];

const place: PlaceProps = {
  placeId: 42,
  placeName: '세종식당',
  mainImageUrl: photos[0],
  categories: [{ categoryId: 1, categoryName: category }],
  tags: [],
  viewCount: 4,
  reviewCount: 0,
  isPartnership: false,
};

const detail: DetailPlaceProps = {
  id: place.placeId,
  name: place.placeName,
  categories: place.categories,
  tags: place.tags,
  images: photos.map((url, index) => ({ imageId: index + 1, url })),
  viewCount: place.viewCount,
  mapLinks: { naverMap: '', kakaoMap: '', googleMap: '' },
  isPartnership: false,
  partnershipContent: '',
};

const reviewSummary: ReviewStats = {
  reviewCount: 0,
  averageRate: 0,
  ratingDistribution: { '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 },
};

const apiData = new Map<string, unknown>([
  ['/api/places/hot', [place]],
  ['/api/categories', place.categories],
  ['/api/tags', []],
  [
    '/api/places',
    {
      places: [place],
      page: {
        page: 0,
        size: 9,
        totalElements: 1,
        totalPages: 1,
        hasNext: false,
      },
    },
  ],
  ['/api/places/42', detail],
  ['/api/places/42/reviews', []],
  ['/api/places/42/reviews/summary', reviewSummary],
]);

async function setMockSession(page: Page) {
  await page.addInitScript(() => {
    const payload = btoa(
      JSON.stringify({
        sub: '20260001',
        exp: Math.floor(Date.now() / 1000) + 600,
      }),
    ).replace(/=+$/, '');
    localStorage.setItem('accessToken', `test.${payload}.signature`);
  });
}

test.beforeEach(async ({ page, baseURL }) => {
  if (!baseURL) throw new Error('테스트 서버 주소가 필요합니다.');
  const origin = new URL(baseURL).origin;

  await page.route(
    (url) => url.origin !== origin,
    (route) => route.abort(),
  );
  await page.route(`${origin}/api/**`, (route) => {
    const { pathname } = new URL(route.request().url());
    if (!apiData.has(pathname)) {
      return route.fulfill({
        status: 404,
        json: { message: '등록되지 않은 모의 API' },
      });
    }
    return route.fulfill({ json: { data: apiData.get(pathname) } });
  });
});

test('탐색 화면의 지연 로딩 실패 후 기존 카테고리로 복구한다', async ({
  page,
}) => {
  const exploreChunk = (url: URL) =>
    /^\/assets\/ExplorePage-[^/]+\.js$/.test(url.pathname);
  await page.route(exploreChunk, (route) => route.abort());
  await page.goto('/');

  const failedRequest = page.waitForEvent('requestfailed', {
    predicate: (request) => exploreChunk(new URL(request.url())),
  });
  await page.getByRole('link', { name: category, exact: true }).press('Enter');
  await failedRequest;

  await expect(
    page.getByRole('heading', { name: '화면을 불러오지 못했어요' }),
  ).toBeVisible();
  const retry = page.getByRole('button', { name: '다시 불러오기' });
  await expect(retry).toBeFocused();

  await page.unroute(exploreChunk);
  await retry.press('Enter');

  await expect(page).toHaveURL(
    `/explore?category=${encodeURIComponent(category)}`,
  );
  await expect(
    page.getByRole('button', { name: category, exact: true, pressed: true }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: place.placeName }),
  ).toBeVisible();
});

test('장소 사진을 키보드로 열고 닫으면 원래 위치로 포커스가 돌아온다', async ({
  page,
}) => {
  await page.goto('/detail/42');

  const firstPhoto = page.getByRole('button', {
    name: '장소 사진 1 확대',
    exact: true,
  });
  const lightbox = page.getByRole('dialog', { name: 'Lightbox' });
  await expect(firstPhoto).toBeVisible();
  await page
    .getByRole('banner')
    .getByRole('button', { name: /로그인/ })
    .focus();
  await page.keyboard.press('Tab');
  await expect(firstPhoto).toBeFocused();
  await firstPhoto.press('Enter');
  await expect(lightbox).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(lightbox).toBeHidden();
  await expect(firstPhoto).toBeFocused();

  const openGrid = page.getByRole('button', { name: '전체 사진 보기' });
  await openGrid.press('Enter');
  const grid = page.getByRole('dialog', { name: '전체 사진' });
  await expect(grid).toBeVisible();
  const closeGrid = grid.getByRole('button', { name: '닫기' });
  await expect(closeGrid).toBeFocused();
  await page.keyboard.press('Tab');
  const gridPhoto = grid.getByRole('button', {
    name: '장소 사진 1 확대',
    exact: true,
  });
  await expect(gridPhoto).toBeFocused();

  await gridPhoto.press('Enter');
  await expect(lightbox).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(lightbox).toBeHidden();
  await expect(gridPhoto).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(grid).toBeHidden();
  await expect(openGrid).toBeFocused();
});

test.describe('리뷰 작성', () => {
  test.beforeEach(async ({ page }) => {
    await setMockSession(page);
  });

  test('별점과 본문이 비어 있으면 등록 요청을 보내지 않는다', async ({
    page,
  }) => {
    let submissions = 0;
    await page.route('**/api/places/42/reviews', (route) => {
      submissions++;
      return route.fulfill({ status: 400, json: {} });
    });
    await page.goto('/write-review/42');

    const submit = page.getByRole('button', { name: '등록하기' });
    const group = page.getByRole('group', {
      name: '방문하신 장소의 별점을 남겨주세요',
    });
    const content = page.getByRole('textbox', { name: '리뷰를 작성해주세요.' });
    await submit.click();
    await expect(group).toBeFocused();
    await expect(
      page
        .getByRole('alert', { name: '' })
        .filter({ hasText: '별점을 선택해주세요.' }),
    ).toBeVisible();
    await expect(content).toHaveAccessibleDescription(
      '리뷰 내용을 입력해주세요.',
    );

    await page.getByRole('button', { name: '별점 4점' }).click();
    await content.fill('  ');
    await submit.click();
    await expect(content).toBeFocused();
    await expect(content).toHaveAttribute('aria-invalid', 'true');
    expect(submissions).toBe(0);
  });

  test('등록 실패 후 별점·본문·태그·사진을 유지하고 다시 등록할 수 있다', async ({
    page,
  }) => {
    let submissions = 0;
    await page.route('**/api/tags', (route) =>
      route.fulfill({
        json: { data: [{ tagId: 10, tagName: '분위기 좋아요' }] },
      }),
    );
    await page.route('**/api/places/42/reviews', (route) => {
      if (route.request().method() !== 'POST') return route.fallback();
      submissions++;
      return submissions === 1
        ? route.fulfill({ status: 503, json: { message: '모의 등록 실패' } })
        : route.fulfill({ status: 201, json: { data: null } });
    });
    await page.goto('/write-review/42');

    const rating = page.getByRole('button', { name: '별점 4점' });
    const content = page.getByRole('textbox', { name: '리뷰를 작성해주세요.' });
    const tag = page.getByRole('button', { name: '# 분위기 좋아요' });
    const submit = page.getByRole('button', { name: '등록하기' });
    await rating.click();
    await tag.click();
    await content.fill('맛있게 먹었어요.');
    await page
      .locator('input[type="file"]')
      .setInputFiles('public/asset/place-item-card/cafe-example.jpg');
    const preview = page.getByRole('img', { name: 'preview-0' });
    await expect(preview).toBeVisible();
    await submit.click();

    await expect(page.getByRole('alert')).toHaveText(
      '리뷰를 등록하지 못했어요. 잠시 후 다시 시도해주세요.',
    );
    await expect(rating).toHaveAttribute('aria-pressed', 'true');
    await expect(tag).toHaveAttribute('aria-pressed', 'true');
    await expect(content).toHaveValue('맛있게 먹었어요.');
    await expect(preview).toBeVisible();

    await submit.click();
    await expect(page).toHaveURL('/detail/42');
    expect(submissions).toBe(2);
  });
});

test('룰렛에서 중복 장소를 한 번만 선택하고 직접 입력한 후보는 유지한다', async ({
  page,
}) => {
  const candidate = { placeId: place.placeId, placeName: place.placeName };
  await page.route('**/api/roulette/places/*', (route) =>
    route.fulfill({ json: { places: [candidate, candidate] } }),
  );
  await page.goto('/roulette');

  const selectAll = page.getByRole('button', { name: '전체 선택하기' });
  const placeButton = page.getByRole('button', { name: place.placeName });
  const spin = page.getByRole('button', { name: 'SPIN', exact: true });
  await expect(placeButton).toHaveCount(1);
  await selectAll.click();
  await expect(placeButton).toHaveAttribute('aria-pressed', 'true');
  await expect(spin).toBeDisabled();

  const input = page.getByPlaceholder('장소명을 입력하세요');
  await input.fill('직접 고른 장소');
  await input.press('Enter');
  await expect(spin).toBeEnabled();

  await page.getByRole('button', { name: '식당', exact: true }).click();
  await expect(selectAll).toHaveAttribute('aria-pressed', 'true');
  await selectAll.click();
  await expect(placeButton).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByText('직접 고른 장소', { exact: true })).toBeVisible();
  await expect(spin).toBeDisabled();
});

test('룰렛이 돌아가는 동안 후보 편집을 잠그고 결과를 확인하면 다시 편집할 수 있다', async ({
  page,
}) => {
  await page.route('**/api/roulette/places/*', (route) =>
    route.fulfill({
      json: {
        places: [{ placeId: place.placeId, placeName: place.placeName }],
      },
    }),
  );
  await page.goto('/roulette');

  const placeButton = page.getByRole('button', { name: place.placeName });
  await placeButton.click();
  const input = page.getByPlaceholder('장소명을 입력하세요');
  await input.fill('직접 고른 장소');
  await input.press('Enter');

  const spin = page.getByRole('button', { name: 'SPIN', exact: true });
  const selectAll = page.getByRole('button', { name: '전체 선택하기' });
  const removeManual = page.getByRole('button', {
    name: '직접 고른 장소 후보 삭제',
  });
  await spin.click();
  await expect(spin).toBeDisabled();
  await expect(selectAll).toBeDisabled();
  await expect(placeButton).toBeDisabled();
  await expect(input).toBeDisabled();
  await expect(removeManual).toBeDisabled();

  await expect(
    page.getByRole('heading', { name: /^(세종식당|직접 고른 장소)$/ }),
  ).toBeVisible({ timeout: 10_000 });
  await page.getByRole('button', { name: '닫기', exact: true }).click();
  await expect(input).toBeEnabled();
  await expect(placeButton).toHaveAttribute('aria-pressed', 'true');
  await removeManual.click();
  await expect(spin).toBeDisabled();
});

const collections = [
  {
    name: '저장한 장소',
    url: '/mypage/myPlaces',
    api: '/api/places/favorites/me',
    error: '저장한 장소를 불러오지 못했어요.',
    success: [place],
    recoveredText: place.placeName,
  },
  {
    name: '내 리뷰',
    url: '/mypage/myReviews',
    api: '/api/mypage/reviews',
    error: '내 리뷰를 불러오지 못했어요.',
    success: [],
    recoveredText: '아직 작성한 리뷰가 없어요.',
  },
];

for (const collection of collections) {
  test(`${collection.name} 조회가 실패하면 재시도 결과를 표시한다`, async ({
    page,
  }) => {
    await setMockSession(page);

    let recovered = false;
    await page.route(
      (url) => url.pathname === collection.api,
      (route) => {
        if (recovered) {
          return route.fulfill({ json: { data: collection.success } });
        }
        return route.fulfill({
          status: 503,
          json: { message: '모의 조회 실패' },
        });
      },
    );

    await page.goto(collection.url);
    await expect(page.getByRole('alert')).toHaveText(collection.error, {
      timeout: 15_000,
    });
    recovered = true;
    await page.getByRole('button', { name: '다시 시도' }).click();
    await expect(
      page.getByText(collection.recoveredText, { exact: true }),
    ).toBeVisible();
    await expect(page.getByRole('alert')).toHaveCount(0);
  });
}

test.describe('장소 저장', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const payload = btoa(
        JSON.stringify({
          sub: '20260001',
          exp: Math.floor(Date.now() / 1000) + 600,
        }),
      ).replace(/=+$/, '');
      localStorage.setItem('accessToken', `test.${payload}.signature`);
    });
  });

  test('같은 장소의 중복 저장을 막고 화면을 이동해도 갱신이 끝날 때까지 잠근다', async ({
    page,
  }) => {
    const otherPlace = { ...place, placeId: 43, placeName: '세종카페' };
    await page.route(
      (url) => url.pathname === '/api/places',
      (route) =>
        route.fulfill({
          json: {
            data: {
              places: [place, otherPlace],
              page: {
                page: 0,
                size: 9,
                totalElements: 2,
                totalPages: 1,
                hasNext: false,
              },
            },
          },
        }),
    );

    const write = Promise.withResolvers<void>();
    const refresh = Promise.withResolvers<void>();
    let saved = false;
    let submissions = 0;
    await page.route('**/api/places/favorites/me', async (route) => {
      if (saved) await refresh.promise;
      return route.fulfill({ json: { data: saved ? [place] : [] } });
    });
    await page.route('**/api/places/42/favorite', async (route) => {
      expect(route.request().method()).toBe('POST');
      submissions++;
      await write.promise;
      saved = true;
      return route.fulfill({ json: { data: null } });
    });

    try {
      await page.goto('/explore');
      const buttons = page.getByRole('button', {
        name: '장소 저장',
        exact: true,
      });
      await expect(buttons).toHaveCount(2);
      await buttons.first().dblclick();
      await expect(buttons.first()).toBeDisabled();
      await expect(buttons.last()).toBeEnabled();
      await expect.poll(() => submissions).toBe(1);

      await page
        .getByRole('link', { name: place.placeName, exact: true })
        .click();
      await expect(page).toHaveURL('/detail/42');
      await expect(buttons).toHaveCount(1);
      await expect(buttons).toBeDisabled();
      const listRequest = page.waitForRequest((request) =>
        request.url().endsWith('/api/places/favorites/me'),
      );
      write.resolve();
      await listRequest;
      await expect(buttons).toBeDisabled();
      refresh.resolve();
      await expect(buttons).toBeEnabled();
      await expect(buttons).toHaveAttribute('aria-pressed', 'true');
      expect(submissions).toBe(1);

      await page.goto('/mypage/myPlaces');
      await expect(buttons).toHaveAttribute('aria-pressed', 'true');
    } finally {
      write.resolve();
      refresh.resolve();
    }
  });

  test('저장 취소에 실패하면 기존 상태를 유지하고 다시 시도할 수 있다', async ({
    page,
  }) => {
    let saved = true;
    let submissions = 0;
    await page.route('**/api/places/favorites/me', (route) =>
      route.fulfill({ json: { data: saved ? [place] : [] } }),
    );
    await page.route('**/api/places/42/favorite', (route) => {
      expect(route.request().method()).toBe('DELETE');
      submissions++;
      if (submissions === 1) return route.fulfill({ status: 503, json: {} });
      saved = false;
      return route.fulfill({ status: 204 });
    });
    await page.goto('/mypage/myPlaces');
    const button = page.getByRole('button', { name: '장소 저장', exact: true });
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await button.click();
    await expect(
      page.getByText('장소 저장 상태를 변경하지 못했어요.'),
    ).toBeVisible();
    await expect(button).toBeEnabled();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await button.click();
    await expect(
      page.getByText('아직 저장한 장소가 없어요.', { exact: true }),
    ).toBeVisible();
    expect(submissions).toBe(2);
  });
});
