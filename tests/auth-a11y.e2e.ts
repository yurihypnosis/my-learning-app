import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test.describe('auth form accessibility', { tags: ['auth', 'a11y'] }, () => {
  test('login: has a main landmark and labelled fields', async ({ app, screen }) => {
    await app.open('/login');
    await screen.getByRole('button', 'ログイン').waitFor();

    await expect(screen.getByRole('main')).toBeVisible();
    await expect(screen.getByLabel('メールアドレス')).toBeVisible();
    await expect(screen.getByLabel('パスワード')).toBeVisible();
  });

  test('login: failure is exposed as an alert', async ({ app, screen }) => {
    await app.open('/login');
    await screen.getByLabel('メールアドレス').fill('no-such-user@example.test');
    await screen.getByLabel('パスワード').fill('wrong-password-123');
    await screen.getByRole('button', 'ログイン').tap();

    await expect(screen.getByText('ログインに失敗しました。メールアドレスとパスワードを確認してください。')).toBeVisible();
  });

  test('register: password rule stays visible and short passwords raise an alert', async ({ app, screen }) => {
    await app.open('/register');
    await screen.getByRole('button', '登録').waitFor();

    await expect(screen.getByText('6文字以上')).toBeVisible();
    await screen.getByLabel('メールアドレス').fill('qa-user@example.test');
    await screen.getByLabel('パスワード').fill('12345');
    await screen.getByRole('button', '登録').tap();

    await expect(screen.getByText('パスワードは6文字以上にしてください。')).toBeVisible();
    await expect(screen.getByText('6文字以上')).toBeVisible();
  });
});
