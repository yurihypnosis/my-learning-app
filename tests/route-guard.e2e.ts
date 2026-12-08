import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

// 未ログインで保護ルートを開くと /login に送られる（src/proxy.ts の updateSession）。
// 保護対象の固定セットなので、1ルート1テストで回す。
const protectedRoutes = [
  '/',
  '/catalog',
  '/flashcards',
  '/log',
  '/roadmap',
  '/mindset',
  '/code-tour',
  '/g-kentei/cheatsheet',
  '/api/questions',
];

test.describe('route guard', { tags: ['guard', 'smoke'] }, () => {
  test.each(protectedRoutes.map((route) => ({ route })))(
    'redirects signed-out visitors from $route to the login page',
    async ({ route }, { app, screen, browser }) => {
      await app.open(route);

      await expect(browser).toHaveURL('/login');
      await expect(screen.getByRole('heading', 'My Learning App')).toBeVisible();
    },
  );

  test('redirects an unknown path to the login page instead of a 404', async ({ app, browser }) => {
    await app.open('/this-page-does-not-exist');

    await expect(browser).toHaveURL('/login');
  });

  // URL の書き方を変えても素通りしない（末尾スラッシュ・大文字・クエリ・深い階層）
  test.each([
    { path: '/catalog/', label: 'a trailing slash' },
    { path: '/Catalog', label: 'a different letter case' },
    { path: '/catalog?x=1', label: 'a query string' },
    { path: '/g-kentei/cheatsheet/extra/segments', label: 'extra path segments' },
  ])('still guards $path ($label)', async ({ path }, { app, screen, browser }) => {
    await app.open(path);

    await expect(browser).toHaveURL(/\/login(\?.*)?$/);
    await expect(screen.getByRole('heading', 'My Learning App')).toBeVisible();
  });

  test('keeps the register page reachable without signing in', async ({ app, screen, browser }) => {
    await app.open('/register');

    await expect(browser).toHaveURL('/register');
    await expect(screen.getByRole('heading', '新規登録')).toBeVisible();
  });
});
