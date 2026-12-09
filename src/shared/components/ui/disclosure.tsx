import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

type Props = {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
};

/** 折りたたみ。標準の details を使うので、キーボードと読み上げがそのまま効く。 */
export function Disclosure({ summary, children, defaultOpen, className }: Props) {
  return (
    <details open={defaultOpen} className={cn("group border-t border-border last:border-b", className)}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-3 text-sm [&::-webkit-details-marker]:hidden">
        <span>{summary}</span>
        <span aria-hidden className="text-xs text-muted group-open:hidden">開く</span>
        <span aria-hidden className="hidden text-xs text-muted group-open:inline">閉じる</span>
      </summary>
      <div className="pb-4 text-sm leading-relaxed text-muted">{children}</div>
    </details>
  );
}
