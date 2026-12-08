import { test, expect } from 'e2e';

// セキュリティヘッダー（next.config.ts）。未ログインでも返る /login で確かめる。
test.describe('security headers', { tags: ['security', 'smoke'] }, () => {
  test('sends the hardening headers on the login page', async ({ request }) => {
    const response = await request.get('/login');

    expect(response.status).toBe(200);
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-frame-options']).toBe('DENY');
    expect(response.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(response.headers['permissions-policy']).toContain('camera=()');
    expect(response.headers['strict-transport-security']).toContain('max-age=');
    expect(response.headers['content-security-policy']).toContain("frame-ancestors 'none'");
  });

  test('does not reveal the framework in X-Powered-By', async ({ request }) => {
    const response = await request.get('/login');

    expect(response.headers['x-powered-by']).toBeUndefined();
  });

  test('also sends the headers on redirects for protected pages', async ({ request }) => {
    const response = await request.get('/catalog', { redirect: 'manual' });

    expect(response.status).toBe(307);
    expect(response.headers['x-frame-options']).toBe('DENY');
  });
});
