import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

// 認証画面の入力まわりのエッジケース（実アカウントは作らない・ダミー接続でも通る）。
const failure = 'ログインに失敗しました。メールアドレスとパスワードを確認してください。';
const tooShort = 'パスワードは6文字以上にしてください。';

// ブラウザ標準の形式チェックで止まるメール（type="email"）
const badEmails = [
  { email: 'abc' },
  { email: 'abc@' },
  { email: '@example.test' },
  { email: 'a b@example.test' },
];

test.describe('login edge cases', { tags: ['auth', 'edge'] }, () => {
  test.beforeEach(async ({ app, screen }) => {
    await app.open('/login');
    await screen.getByRole('button', 'ログイン').waitFor();
  });

  test('submits with the Enter key from the password field', async ({ screen }) => {
    await screen.getByPlaceholder('メールアドレス').fill('no-such-user@example.test');
    await screen.getByPlaceholder('パスワード').fill('wrong-password-123');
    await screen.getByPlaceholder('パスワード').press('Enter');

    await expect(screen.getByText(failure)).toBeVisible();
  });

  test.each(badEmails)('does not submit the malformed email "$email"', async ({ email }, { screen, browser }) => {
    await screen.getByPlaceholder('メールアドレス').fill(email);
    await screen.getByPlaceholder('パスワード').fill('some-password-123');
    await screen.getByRole('button', 'ログイン').tap();

    await expect(browser).toHaveURL('/login');
    await expect(screen.getByText(failure)).toBeHidden();
  });

  test('ignores spaces around the email and still reports a normal failure', async ({ screen }) => {
    await screen.getByPlaceholder('メールアドレス').fill('  no-such-user@example.test  ');
    await screen.getByPlaceholder('パスワード').fill('wrong-password-123');
    await screen.getByRole('button', 'ログイン').tap();

    await expect(screen.getByText(failure)).toBeVisible();
  });

  test('handles a 300-character email without breaking the page', async ({ screen, browser }) => {
    await screen.getByPlaceholder('メールアドレス').fill(`${'a'.repeat(280)}@example.test`);
    await screen.getByPlaceholder('パスワード').fill('wrong-password-123');
    await screen.getByRole('button', 'ログイン').tap();

    await expect(screen.getByText(failure)).toBeVisible();
    await expect(browser).toHaveURL('/login');
  });

  test('treats an HTML/script payload in the password as plain input', async ({ screen, browser }) => {
    await screen.getByPlaceholder('メールアドレス').fill('no-such-user@example.test');
    await screen.getByPlaceholder('パスワード').fill('"><img src=x onerror=alert(1)><script>alert(1)</script>');
    await screen.getByRole('button', 'ログイン').tap();

    await expect(screen.getByText(failure)).toBeVisible();
    await expect(screen.getByRole('heading', 'My Learning App')).toBeVisible();
    await expect(browser).toHaveURL('/login');
  });

  test('re-enables the submit button after a failed login', async ({ screen }) => {
    await screen.getByPlaceholder('メールアドレス').fill('no-such-user@example.test');
    await screen.getByPlaceholder('パスワード').fill('wrong-password-123');
    await screen.getByRole('button', 'ログイン').tap();

    await expect(screen.getByText(failure)).toBeVisible();
    await expect(screen.getByRole('button', 'ログイン')).toBeEnabled();
  });

  test('has the app title in the browser tab', async ({ browser }) => {
    await expect(browser).toHaveTitle('My Learning App');
  });

  test('stays on the login page after a reload', async ({ browser, screen }) => {
    await browser.reload();

    await expect(browser).toHaveURL('/login');
    await expect(screen.getByRole('button', 'ログイン')).toBeVisible();
  });

  test('returns to the login page with the browser back button after visiting register', async ({ screen, browser }) => {
    await screen.getByRole('link', '新規登録').tap();
    await expect(browser).toHaveURL('/register');

    await browser.back();

    await expect(browser).toHaveURL('/login');
    await expect(screen.getByRole('button', 'ログイン')).toBeVisible();
  });

  test('keeps every control visible on a 375px-wide phone screen', async ({ app, screen, browser }) => {
    await browser.setViewport({ width: 375, height: 667 });
    await app.open('/login');

    await expect(screen.getByRole('heading', 'My Learning App')).toBeVisible();
    await expect(screen.getByPlaceholder('メールアドレス')).toBeVisible();
    await expect(screen.getByPlaceholder('パスワード')).toBeVisible();
    await expect(screen.getByRole('button', 'ログイン')).toBeVisible();
  });
});

test.describe('register edge cases', { tags: ['auth', 'edge'] }, () => {
  test.beforeEach(async ({ app, screen }) => {
    await app.open('/register');
    await screen.getByRole('button', '登録').waitFor();
  });

  test.each(badEmails)('does not submit the malformed email "$email"', async ({ email }, { screen, browser }) => {
    await screen.getByPlaceholder('メールアドレス').fill(email);
    await screen.getByPlaceholder('パスワード（6文字以上）').fill('123456');
    await screen.getByRole('button', '登録').tap();

    await expect(browser).toHaveURL('/register');
    await expect(screen.getByText(tooShort)).toBeHidden();
  });

  // 文字数で数える: 全角5文字・絵文字2個（UTF-16 では4）はどちらも6文字未満
  test.each([
    { label: 'five full-width characters', password: 'あいうえお' },
    { label: 'two emoji', password: '😀😀' },
  ])('rejects $label as too short', async ({ password }, { screen }) => {
    await screen.getByPlaceholder('メールアドレス').fill('qa-user@example.test');
    await screen.getByPlaceholder('パスワード（6文字以上）').fill(password);
    await screen.getByRole('button', '登録').tap();

    await expect(screen.getByText(tooShort)).toBeVisible();
  });

  test('rejects a short password submitted with the Enter key', async ({ screen }) => {
    await screen.getByPlaceholder('メールアドレス').fill('qa-user@example.test');
    await screen.getByPlaceholder('パスワード（6文字以上）').fill('abc');
    await screen.getByPlaceholder('パスワード（6文字以上）').press('Enter');

    await expect(screen.getByText(tooShort)).toBeVisible();
  });

  test('has the app title in the browser tab', async ({ browser }) => {
    await expect(browser).toHaveTitle('My Learning App');
  });
});
