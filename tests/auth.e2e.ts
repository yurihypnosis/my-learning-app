import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

// ログイン・新規登録画面の検証。実在アカウントを作らない・Supabase の応答に依存しない
// ケースだけを自動化している（認証後のケースは未自動化）。
test.describe('login page', { tags: ['auth', 'smoke'] }, () => {
  const labels = {
    email: 'メールアドレス',
    password: 'パスワード',
    submit: 'ログイン',
    failure: 'ログインに失敗しました。メールアドレスとパスワードを確認してください。',
  };

  test.beforeEach(async ({ app, screen }) => {
    await app.open('/login');
    await screen.getByRole('button', labels.submit).waitFor();
  });

  test('shows the title, both fields and the submit button', async ({ screen }) => {
    await expect(screen.getByRole('heading', 'My Learning App')).toBeVisible();
    await expect(screen.getByPlaceholder(labels.email)).toBeVisible();
    await expect(screen.getByPlaceholder(labels.password)).toBeVisible();
    await expect(screen.getByRole('button', labels.submit)).toBeEnabled();
  });

  test('does not submit when both fields are empty', async ({ screen, browser }) => {
    // 空送信そのものが対象の低レベル操作（HTML の required で止まる）
    await screen.getByRole('button', labels.submit).tap();

    await expect(browser).toHaveURL('/login');
    await expect(screen.getByText(labels.failure)).toBeHidden();
  });

  test('does not submit when only the email is filled', async ({ screen, browser }) => {
    await screen.getByPlaceholder(labels.email).fill('qa-user@example.test');
    await screen.getByRole('button', labels.submit).tap();

    await expect(browser).toHaveURL('/login');
    await expect(screen.getByText(labels.failure)).toBeHidden();
  });

  test('shows a generic failure message for wrong credentials', async ({ screen, browser }) => {
    await screen.getByPlaceholder(labels.email).fill('no-such-user@example.test');
    await screen.getByPlaceholder(labels.password).fill('wrong-password-123');
    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByText(labels.failure)).toBeVisible();
    await expect(browser).toHaveURL('/login');
    // 失敗後も入力済みのメールアドレスは消えない
    await expect(screen.getByPlaceholder(labels.email)).toHaveValue('no-such-user@example.test');
  });

  test('links to the register page', async ({ screen, browser }) => {
    await screen.getByRole('link', '新規登録').tap();

    await expect(browser).toHaveURL('/register');
    await expect(screen.getByRole('heading', '新規登録')).toBeVisible();
  });
});

test.describe('register page', { tags: ['auth'] }, () => {
  const labels = {
    email: 'メールアドレス',
    password: 'パスワード（6文字以上）',
    submit: '登録',
    tooShort: 'パスワードは6文字以上にしてください。',
  };

  test.beforeEach(async ({ app, screen }) => {
    await app.open('/register');
    await screen.getByRole('button', labels.submit).waitFor();
  });

  test('shows the title, both fields and the submit button', async ({ screen }) => {
    await expect(screen.getByRole('heading', '新規登録')).toBeVisible();
    await expect(screen.getByPlaceholder(labels.email)).toBeVisible();
    await expect(screen.getByPlaceholder(labels.password)).toBeVisible();
    await expect(screen.getByRole('button', labels.submit)).toBeEnabled();
  });

  // 境界値: 6文字未満は Supabase を呼ぶ前にクライアントで弾かれる（1・5文字。0文字は下の空送信）
  test.each([
    { length: 1, password: '1' },
    { length: 5, password: '12345' },
  ])(
    'rejects a $length-character password before calling the server',
    async ({ password }, { screen, browser }) => {
      await screen.getByPlaceholder(labels.email).fill('qa-user@example.test');
      await screen.getByPlaceholder(labels.password).fill(password);
      await screen.getByRole('button', labels.submit).tap();

      await expect(screen.getByText(labels.tooShort)).toBeVisible();
      await expect(browser).toHaveURL('/register');
    },
  );

  test('does not submit when both fields are empty', async ({ screen, browser }) => {
    await screen.getByRole('button', labels.submit).tap();

    await expect(browser).toHaveURL('/register');
    await expect(screen.getByText(labels.tooShort)).toBeHidden();
  });

  test('links back to the login page', async ({ screen, browser }) => {
    await screen.getByRole('link', 'ログイン').tap();

    await expect(browser).toHaveURL('/login');
    await expect(screen.getByRole('heading', 'My Learning App')).toBeVisible();
  });
});
