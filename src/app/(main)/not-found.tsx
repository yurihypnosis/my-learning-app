import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[40vh] max-w-sm flex-col items-center justify-center gap-4 text-center">
      <p className="text-sm text-muted">このページは見つかりませんでした。</p>
      <Link href="/" className="btn-ghost inline-flex items-center">ホームへ戻る</Link>
    </div>
  );
}
