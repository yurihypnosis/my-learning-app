"use client";

import { Button } from "@/shared/components/ui/button";

export default function MainError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto flex min-h-[40vh] max-w-sm flex-col items-center justify-center gap-4 text-center" role="alert">
      <p className="text-sm text-muted">画面を表示できませんでした。通信を確認して、もう一度試してください。</p>
      <Button onClick={reset}>もう一度読み込む</Button>
    </div>
  );
}
