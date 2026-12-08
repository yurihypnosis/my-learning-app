import { test, expect } from 'e2e';

// 未ログインの API 呼び出しは、データを返さず /login へリダイレクトされる（src/proxy.ts）。
// リダイレクトを追わず、レスポンスそのものを見る。
test.describe('api guard', { tags: ['guard', 'api'] }, () => {
  test('redirects an unauthenticated GET /api/questions to /login', async ({ request }) => {
    const response = await request.get('/api/questions', { redirect: 'manual' });

    expect(response.status).toBe(307);
    expect(response.headers['location']).toContain('/login');
  });

  test('redirects an unauthenticated POST /api/fsrs/backfill to /login', async ({ request }) => {
    const response = await request.post('/api/fsrs/backfill', { json: {}, redirect: 'manual' });

    expect(response.status).toBe(307);
    expect(response.headers['location']).toContain('/login');
  });
});
