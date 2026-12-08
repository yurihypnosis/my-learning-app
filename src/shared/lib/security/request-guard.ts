// API ルート共通の入力ガード（OWASP: CSRF / 入力検証 / エラーメッセージからの情報漏えい対策）。

// ブラウザからの POST は Origin ヘッダーが付く。付いていて、かつ自分のホストと違う場合だけ
// 他サイトからの送信とみなして弾く（Origin の無い curl やサーバー間呼び出しは通す）。
export function isCrossSiteRequest(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!host) return true;
  try {
    return new URL(origin).host !== host;
  } catch {
    return true;
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}

// 壊れた JSON は例外にせず null を返す（呼び出し側が 400 を返す）。
export async function readJson(req: Request): Promise<unknown | null> {
  try {
    return await req.json();
  } catch {
    return null;
  }
}
